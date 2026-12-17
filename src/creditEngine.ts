import { randomUUID } from "node:crypto";
import { settings } from "./config.js";
import {
  CreditReservation,
  InMemoryStore,
  LedgerEntry,
  LedgerEntryType,
  ReservationStatus,
  Wallet,
  newId,
  utcnow,
} from "./models.js";

export class CreditEngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CreditEngineError";
  }
}

export class InsufficientCreditsError extends CreditEngineError {
  constructor(message: string) {
    super(message);
    this.name = "InsufficientCreditsError";
  }
}

export class ReservationNotFoundError extends CreditEngineError {
  constructor(message: string) {
    super(message);
    this.name = "ReservationNotFoundError";
  }
}

export class InvalidStateError extends CreditEngineError {
  constructor(message: string) {
    super(message);
    this.name = "InvalidStateError";
  }
}

export class ConcurrentModificationError extends CreditEngineError {
  constructor(message: string) {
    super(message);
    this.name = "ConcurrentModificationError";
  }
}

export class CreditEngine {
  constructor(private readonly store: InMemoryStore) {}

  getWallet(userId: string): Wallet {
    const wallet = this.store.walletsByUserId.get(userId);
    if (!wallet) {
      throw new CreditEngineError(`Wallet not found for user ${userId}`);
    }
    return wallet;
  }

  ensureWallet(userId: string, initialCredits = 0.0): Wallet {
    const existing = this.store.walletsByUserId.get(userId);
    if (existing) {
      return existing;
    }
    const wallet: Wallet = {
      id: newId(),
      userId,
      availableCredits: initialCredits,
      reservedCredits: 0.0,
      version: 1,
      updatedAt: utcnow(),
    };
    this.store.wallets.set(wallet.id, wallet);
    this.store.walletsByUserId.set(userId, wallet);
    return wallet;
  }

  private appendLedger(params: {
    walletId: string | null;
    jobId: string | null;
    entryType: LedgerEntryType;
    amount: number;
    balanceAfter: number | null;
    description: string;
    idempotencyKey: string;
    metadata?: Record<string, unknown>;
  }): LedgerEntry {
    if (this.store.ledgerByIdempotencyKey.has(params.idempotencyKey)) {
      throw new CreditEngineError(`Duplicate ledger entry for key ${params.idempotencyKey}`);
    }

    const entry: LedgerEntry = {
      id: newId(),
      walletId: params.walletId,
      jobId: params.jobId,
      entryType: params.entryType,
      amount: params.amount,
      balanceAfter: params.balanceAfter,
      description: params.description,
      idempotencyKey: params.idempotencyKey,
      metadataJson: params.metadata ?? {},
      createdAt: utcnow(),
    };

    this.store.ledgerEntries.push(entry);
    this.store.ledgerByIdempotencyKey.set(entry.idempotencyKey, entry);
    return entry;
  }

  reserveCredits(params: {
    userId: string;
    jobId: string;
    amount: number;
    ttlSeconds?: number;
    idempotencyKey?: string;
  }): CreditReservation {
    const { userId, jobId, amount, ttlSeconds, idempotencyKey } = params;
    if (amount <= 0) {
      throw new CreditEngineError("Reservation amount must be positive");
    }

    const wallet = this.getWallet(userId);
    if (wallet.availableCredits < amount) {
      throw new InsufficientCreditsError(
        `Insufficient credits: available=${wallet.availableCredits}, required=${amount}`
      );
    }

    const oldVersion = wallet.version;
    const newAvailable = wallet.availableCredits - amount;
    const newReserved = wallet.reservedCredits + amount;

    if (wallet.version !== oldVersion) {
      throw new ConcurrentModificationError("Wallet was modified concurrently; retry");
    }

    wallet.availableCredits = newAvailable;
    wallet.reservedCredits = newReserved;
    wallet.version = oldVersion + 1;
    wallet.updatedAt = utcnow();

    const ttl = ttlSeconds ?? settings.defaultReservationTtlSeconds;
    const expiresAt = new Date(Date.now() + ttl * 1000);

    const reservation: CreditReservation = {
      id: newId(),
      walletId: wallet.id,
      jobId,
      amount,
      status: ReservationStatus.ACTIVE,
      expiresAt,
      createdAt: utcnow(),
      settledAt: null,
    };
    this.store.reservations.set(reservation.id, reservation);
    this.store.reservationsByJobId.set(jobId, reservation);

    this.appendLedger({
      walletId: wallet.id,
      jobId,
      entryType: LedgerEntryType.RESERVE,
      amount,
      balanceAfter: newAvailable,
      description: `Reserved ${amount} credits for job ${jobId}`,
      idempotencyKey: idempotencyKey ?? `reserve:${jobId}:${randomUUID().slice(0, 8)}`,
    });

    return reservation;
  }

  commitReservation(params: {
    jobId: string;
    amount?: number;
    idempotencyKey?: string;
  }): [CreditReservation, number] {
    const { jobId, amount, idempotencyKey } = params;
    const reservation = this.store.reservationsByJobId.get(jobId);
    if (!reservation) {
      throw new ReservationNotFoundError(`No reservation for job ${jobId}`);
    }
    if (reservation.status !== ReservationStatus.ACTIVE) {
      throw new InvalidStateError(`Reservation status is ${reservation.status}, expected ACTIVE`);
    }

    const chargeAmount = amount !== undefined ? amount : reservation.amount;
    if (chargeAmount > reservation.amount) {
      throw new CreditEngineError("Cannot charge more than reserved");
    }

    const wallet = this.store.wallets.get(reservation.walletId);
    if (!wallet) {
      throw new CreditEngineError(`Wallet ${reservation.walletId} not found`);
    }

    const oldVersion = wallet.version;
    const newReserved = wallet.reservedCredits - reservation.amount;
    const refundToAvailable = reservation.amount - chargeAmount;
    const newAvailable = wallet.availableCredits + refundToAvailable;

    if (wallet.version !== oldVersion) {
      throw new ConcurrentModificationError("Wallet concurrent modification on commit");
    }

    wallet.availableCredits = newAvailable;
    wallet.reservedCredits = newReserved;
    wallet.version = oldVersion + 1;
    wallet.updatedAt = utcnow();

    reservation.status = ReservationStatus.COMMITTED;
    reservation.settledAt = utcnow();

    this.appendLedger({
      walletId: wallet.id,
      jobId,
      entryType: LedgerEntryType.COMMIT,
      amount: chargeAmount,
      balanceAfter: newAvailable,
      description: `Committed ${chargeAmount} credits for successful job ${jobId}`,
      idempotencyKey: idempotencyKey ?? `commit:${jobId}`,
      metadata: { original_reserved: reservation.amount, charged: chargeAmount },
    });

    return [reservation, chargeAmount];
  }

  releaseReservation(params: {
    jobId: string;
    reason?: string;
    idempotencyKey?: string;
  }): CreditReservation {
    const { jobId, reason = "quality_failed", idempotencyKey } = params;
    const reservation = this.store.reservationsByJobId.get(jobId);
    if (!reservation) {
      throw new ReservationNotFoundError(`No reservation for job ${jobId}`);
    }
    if (reservation.status !== ReservationStatus.ACTIVE) {
      if (
        reservation.status === ReservationStatus.RELEASED ||
        reservation.status === ReservationStatus.COMMITTED
      ) {
        return reservation;
      }
      throw new InvalidStateError(`Cannot release reservation in status ${reservation.status}`);
    }

    const wallet = this.store.wallets.get(reservation.walletId);
    if (!wallet) {
      throw new CreditEngineError(`Wallet ${reservation.walletId} not found`);
    }

    const oldVersion = wallet.version;
    const newAvailable = wallet.availableCredits + reservation.amount;
    const newReserved = wallet.reservedCredits - reservation.amount;

    if (wallet.version !== oldVersion) {
      throw new ConcurrentModificationError("Wallet concurrent modification on release");
    }

    wallet.availableCredits = newAvailable;
    wallet.reservedCredits = newReserved;
    wallet.version = oldVersion + 1;
    wallet.updatedAt = utcnow();

    reservation.status = ReservationStatus.RELEASED;
    reservation.settledAt = utcnow();

    this.appendLedger({
      walletId: wallet.id,
      jobId,
      entryType: LedgerEntryType.RELEASE,
      amount: reservation.amount,
      balanceAfter: newAvailable,
      description: `Released ${reservation.amount} credits for job ${jobId}: ${reason}`,
      idempotencyKey: idempotencyKey ?? `release:${jobId}`,
      metadata: { reason },
    });

    return reservation;
  }

  refundCommitted(params: {
    jobId: string;
    amount: number;
    reason?: string;
    idempotencyKey?: string;
  }): LedgerEntry {
    const { jobId, amount, reason = "manual_refund", idempotencyKey } = params;
    const reservation = this.store.reservationsByJobId.get(jobId);
    if (!reservation) {
      throw new ReservationNotFoundError(`No reservation for job ${jobId}`);
    }
    if (reservation.status !== ReservationStatus.COMMITTED) {
      throw new InvalidStateError(`Cannot refund reservation in status ${reservation.status}`);
    }

    const wallet = this.store.wallets.get(reservation.walletId);
    if (!wallet) {
      throw new CreditEngineError(`Wallet ${reservation.walletId} not found`);
    }

    const newAvailable = wallet.availableCredits + amount;
    wallet.availableCredits = newAvailable;
    wallet.version += 1;
    wallet.updatedAt = utcnow();

    return this.appendLedger({
      walletId: wallet.id,
      jobId,
      entryType: LedgerEntryType.REFUND,
      amount,
      balanceAfter: newAvailable,
      description: `Refunded ${amount} credits for job ${jobId}: ${reason}`,
      idempotencyKey: idempotencyKey ?? `refund:${jobId}`,
      metadata: { reason },
    });
  }

  recordInfraCost(params: {
    jobId: string;
    amount: number;
    costType?: LedgerEntryType;
    description?: string;
    idempotencyKey?: string;
  }): LedgerEntry {
    const {
      jobId,
      amount,
      costType = LedgerEntryType.PROVIDER_COST,
      description = "",
      idempotencyKey,
    } = params;

    return this.appendLedger({
      walletId: null,
      jobId,
      entryType: costType,
      amount,
      balanceAfter: null,
      description: description || `Infra cost ${amount} for job ${jobId}`,
      idempotencyKey: idempotencyKey ?? `infra:${jobId}:${costType}:${randomUUID().slice(0, 6)}`,
    });
  }

  getBalance(userId: string): {
    available_credits: number;
    reserved_credits: number;
    total_credits: number;
    version: number;
    initial_credits: number;
    net_charged: number;
  } {
    const wallet = this.getWallet(userId);
    const user = this.store.users.get(userId);
    const initial = user?.initialCredits ?? wallet.availableCredits + wallet.reservedCredits;
    const total = wallet.availableCredits + wallet.reservedCredits;
    return {
      available_credits: wallet.availableCredits,
      reserved_credits: wallet.reservedCredits,
      total_credits: total,
      version: wallet.version,
      initial_credits: initial,
      net_charged: Math.max(0, Number((initial - total).toFixed(4))),
    };
  }

  expireStaleReservations(now = utcnow()): Array<{ reservationId: string; jobId: string; amount: number }> {
    const expired: Array<{ reservationId: string; jobId: string; amount: number }> = [];
    for (const reservation of this.store.reservations.values()) {
      if (
        reservation.status === ReservationStatus.ACTIVE &&
        reservation.expiresAt.getTime() <= now.getTime()
      ) {
        const wallet = this.store.wallets.get(reservation.walletId);
        if (!wallet) continue;

        const newAvailable = wallet.availableCredits + reservation.amount;
        const newReserved = Math.max(0, wallet.reservedCredits - reservation.amount);
        wallet.availableCredits = newAvailable;
        wallet.reservedCredits = newReserved;
        wallet.version += 1;
        wallet.updatedAt = now;

        reservation.status = ReservationStatus.EXPIRED;
        reservation.settledAt = now;

        this.appendLedger({
          walletId: wallet.id,
          jobId: reservation.jobId,
          entryType: LedgerEntryType.RELEASE,
          amount: reservation.amount,
          balanceAfter: newAvailable,
          description: `Expired reservation TTL released ${reservation.amount} credits for job ${reservation.jobId}`,
          idempotencyKey: `expire:${reservation.id}`,
          metadata: { reason: "reservation_ttl_expired" },
        });

        expired.push({
          reservationId: reservation.id,
          jobId: reservation.jobId,
          amount: reservation.amount,
        });
      }
    }
    return expired;
  }
}

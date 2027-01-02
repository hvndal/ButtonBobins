import StoreKit

/// Unused: the game is paid up front. Owns the StoreKit 2 transaction listener. Purchase flow is built in M12.
@MainActor
final class StoreManager {
    private var updatesTask: Task<Void, Never>?

    init() {
        updatesTask = Task.detached(priority: .background) {
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                }
            }
        }
    }

    deinit {
        updatesTask?.cancel()
    }
}

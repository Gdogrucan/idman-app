import ActivityKit
import Foundation

/// Kilitli ekrandaki dinlenme sayacının verisi. Hem uygulama hem de RestWidget eklentisi derler.
@available(iOS 16.2, *)
struct RestAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var from: Date
        var end: Date
        var next: String
        var detail: String
    }

    // Metinler, uygulamada seçili dilde web tarafından gelir.
    var label: String
    var done: String
    var orange: Bool
}

import ActivityKit
import Foundation

@available(iOS 16.2, *)
struct LiveTimerAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var revision: Int
        var phase: String
        var startedAt: Date
        var endsAt: Date
        var phaseLabel: String
        var exerciseName: String
        var nextSet: String
    }
    var timerId: String
    var sessionId: String
}

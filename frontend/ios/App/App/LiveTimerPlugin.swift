import Capacitor
import ActivityKit

@objc(LiveTimerPlugin)
public class LiveTimerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "LiveTimerPlugin"
    public let jsName = "LiveTimer"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getCapabilities", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise)
    ]
    @objc func getCapabilities(_ call: CAPPluginCall) {
        var supported = false
        if #available(iOS 16.2, *) { supported = ActivityAuthorizationInfo().areActivitiesEnabled }
        call.resolve(["native": true, "liveActivity": supported, "ongoingNotification": false])
    }
    @objc func update(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *), ActivityAuthorizationInfo().areActivitiesEnabled,
            let timerId = call.getString("timerId"), !timerId.isEmpty,
            let sessionId = call.getString("sessionId"), !sessionId.isEmpty,
            let revision = call.getInt("revision"), revision > 0,
            let start = call.getDouble("startedAt"), let end = call.getDouble("endsAt"),
            end > start, end > Date().timeIntervalSince1970 * 1000,
            end - Date().timeIntervalSince1970 * 1000 <= 86400000 else { call.resolve(); return }
        let state = LiveTimerAttributes.ContentState(revision: revision, phase: call.getString("phase") ?? "rest",
            startedAt: Date(timeIntervalSince1970: start / 1000), endsAt: Date(timeIntervalSince1970: end / 1000),
            phaseLabel: call.getString("phaseLabel") ?? "", exerciseName: call.getString("exerciseName") ?? "FPP", nextSet: call.getString("nextSet") ?? "")
        Task { @MainActor in
            do {
                let content = ActivityContent(state: state, staleDate: state.endsAt)
                var existing: Activity<LiveTimerAttributes>?
                for activity in Activity<LiveTimerAttributes>.activities {
                    if activity.attributes.timerId == timerId && activity.attributes.sessionId == sessionId { existing = activity }
                    else { await activity.end(nil, dismissalPolicy: .immediate) }
                }
                if let activity = existing {
                    if activity.content.state.revision <= revision { await activity.update(content) }
                } else {
                    _ = try Activity.request(attributes: LiveTimerAttributes(timerId: timerId, sessionId: sessionId), content: content, pushType: nil)
                }
                call.resolve()
            } catch { call.reject("Live Activity unavailable") }
        }
    }
    @objc func end(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else { call.resolve(); return }
        Task { @MainActor in
            for activity in Activity<LiveTimerAttributes>.activities { await activity.end(nil, dismissalPolicy: .immediate) }
            call.resolve()
        }
    }
}

class LiveTimerViewController: CAPBridgeViewController {
    override func capacitorDidLoad() { bridge?.registerPluginInstance(LiveTimerPlugin()) }
}

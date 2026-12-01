import ActivityKit
import SwiftUI
import WidgetKit

private let accent = Color(red: 15 / 255, green: 139 / 255, blue: 141 / 255)

struct TimerCountdown: View {
    let state: LiveTimerAttributes.ContentState
    var body: some View {
        Text(timerInterval: state.startedAt...state.endsAt, countsDown: true, showsHours: false)
            .monospacedDigit().foregroundStyle(accent).accessibilityLabel(Text(state.phaseLabel))
    }
}
@main
struct LiveTimerWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: LiveTimerAttributes.self) { context in
            VStack(alignment: .leading, spacing: 6) {
                HStack { Text("FPP").bold(); Spacer(); Text(context.state.phaseLabel).font(.caption) }
                Text(context.state.exerciseName).lineLimit(1).privacySensitive()
                HStack {
                    TimerCountdown(state: context.state).font(.system(size: 36, weight: .semibold))
                    Spacer()
                    Text(context.state.nextSet).font(.caption).privacySensitive()
                }
            }.padding().activityBackgroundTint(Color(white: 0.10)).activitySystemActionForegroundColor(.white)
                .widgetURL(URL(string: "fitproplayer://workout"))
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) { Text("FPP").foregroundStyle(accent) }
                DynamicIslandExpandedRegion(.trailing) { Text(context.state.phaseLabel).font(.caption) }
                DynamicIslandExpandedRegion(.center) { TimerCountdown(state: context.state).font(.title2) }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack { Text(context.state.exerciseName).lineLimit(1); Text(context.state.nextSet).font(.caption) }.privacySensitive()
                }
            } compactLeading: { Text("FPP").foregroundStyle(accent) }
              compactTrailing: { TimerCountdown(state: context.state).frame(width: 48) }
              minimal: { TimerCountdown(state: context.state).font(.caption2).frame(width: 42) }
              .widgetURL(URL(string: "fitproplayer://workout")).keylineTint(accent)
        }
    }
}

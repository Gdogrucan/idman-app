import ActivityKit
import SwiftUI
import WidgetKit

@main
struct RestWidgetBundle: WidgetBundle {
    var body: some Widget { RestWidget() }
}

/// Kilitli ekranda ve Dynamic Island'da dinlenme geri sayımı. Sayacı sistem yürütür, uygulamanın açık olması gerekmez.
struct RestWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: RestAttributes.self) { context in
            LockView(context: context)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(context.attributes.label).font(.caption).foregroundStyle(.secondary)
                        Countdown(context: context).font(.system(size: 34, weight: .semibold))
                    }
                }
                DynamicIslandExpandedRegion(.trailing) { NextUp(state: context.state) }
                DynamicIslandExpandedRegion(.bottom) { Bar(context: context) }
            } compactLeading: {
                Image(systemName: "timer").foregroundStyle(accent(context))
            } compactTrailing: {
                Countdown(context: context).frame(width: 44)
            } minimal: {
                Image(systemName: "timer").foregroundStyle(accent(context))
            }
            .keylineTint(accent(context))
        }
    }
}

private func accent(_ context: ActivityViewContext<RestAttributes>) -> Color {
    context.attributes.orange ? Color(red: 1, green: 0.35, blue: 0.12) : Color(red: 0.31, green: 0.69, blue: 0.94)
}

private struct Countdown: View {
    let context: ActivityViewContext<RestAttributes>
    var body: some View {
        if context.isStale {
            Text("0:00").monospacedDigit()
        } else {
            Text(timerInterval: context.state.from...context.state.end, countsDown: true)
                .monospacedDigit()
                .multilineTextAlignment(.leading)
        }
    }
}

private struct Bar: View {
    let context: ActivityViewContext<RestAttributes>
    var body: some View {
        if context.isStale {
            Text(context.attributes.done).font(.headline)
        } else {
            ProgressView(timerInterval: context.state.from...context.state.end, countsDown: true) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .tint(accent(context))
        }
    }
}

private struct NextUp: View {
    let state: RestAttributes.ContentState
    var body: some View {
        VStack(alignment: .trailing, spacing: 2) {
            Text(state.next).font(.headline).lineLimit(2)
            Text(state.detail).font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
        }
        .multilineTextAlignment(.trailing)
    }
}

private struct LockView: View {
    let context: ActivityViewContext<RestAttributes>
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .center, spacing: 12) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(context.attributes.label).font(.subheadline).foregroundStyle(.secondary)
                    Countdown(context: context).font(.system(size: 42, weight: .semibold))
                }
                Spacer(minLength: 8)
                NextUp(state: context.state)
            }
            Bar(context: context)
        }
        .padding(16)
    }
}

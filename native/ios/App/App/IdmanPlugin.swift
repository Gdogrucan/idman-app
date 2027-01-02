import Foundation
import Capacitor
import HealthKit
import UserNotifications
import AudioToolbox
import ActivityKit
import Vision
import UIKit

/// Web tarafının kullandığı iPhone özellikleri: kayıtların kalıcı kopyası, dinlenme bildirimi ve sayacı, fotoğraftan yazı okuma, Apple Sağlık.
@objc(IdmanPlugin)
final class IdmanPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "IdmanPlugin"
    let jsName = "Idman"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "storeGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "storeSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restNotify", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restCancel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restEnd", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readText", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buzz", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clipSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clipGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthConnect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthSave", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthDelete", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthStats", returnType: CAPPluginReturnPromise)
    ]

    // MARK: - Kalıcı kopya (iOS, web deposunu yer açmak için silebilir)

    private let storeQueue = DispatchQueue(label: "idman.store")

    private func storeURL() throws -> URL {
        try FileManager.default
            .url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            .appendingPathComponent("idman.json")
    }

    @objc func storeGet(_ call: CAPPluginCall) {
        storeQueue.async {
            do {
                let url = try self.storeURL()
                guard FileManager.default.fileExists(atPath: url.path) else { return call.resolve() }
                call.resolve(["value": try String(contentsOf: url, encoding: .utf8)])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func storeSet(_ call: CAPPluginCall) {
        guard let value = call.getString("value") else { return call.reject("value") }
        storeQueue.async {
            do {
                try Data(value.utf8).write(to: self.storeURL(), options: .atomic)
                call.resolve()
            } catch { call.reject(error.localizedDescription) }
        }
    }

    // MARK: - Dinlenme bitti bildirimi (ekran kilitliyken iOS gösterir)

    private let restID = "rest"
    @MainActor private var restTurn = 0
    @MainActor private var restCancelled = false

    @objc func restNotify(_ call: CAPPluginCall) {
        guard let end = date(call.getDouble("at")) else { return call.reject("at") }
        // Metin, uygulamada seçili dilde web tarafından gelir.
        let title = call.getString("title") ?? "Dinlenme bitti"
        let body = call.getString("body") ?? "Sıradaki sete geç."
        let from = date(call.getDouble("from")) ?? Date()
        let label = call.getString("label") ?? "Dinlenme", next = call.getString("next") ?? ""
        let detail = call.getString("detail") ?? "", orange = call.getBool("orange") ?? false
        Task { @MainActor in
            restTurn += 1
            restCancelled = false
            if #available(iOS 16.2, *) {
                showActivity(RestAttributes(label: label, done: body, orange: orange),
                             .init(from: min(from, end), end: end, next: next, detail: detail))
            }
            let turn = restTurn
            let center = UNUserNotificationCenter.current()
            clearRest(center)
            // İlk seferde sistem izni sorar, sonra sormaz.
            let ok = (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
            let left = end.timeIntervalSinceNow
            guard ok, turn == restTurn, left > 0 else { return call.resolve(["scheduled": false]) }
            let content = UNMutableNotificationContent()
            content.title = title
            content.body = body
            content.sound = .default
            do {
                try await center.add(UNNotificationRequest(
                    identifier: restID, content: content,
                    trigger: UNTimeIntervalNotificationTrigger(timeInterval: left, repeats: false)))
                if turn != restTurn {
                    if restCancelled { clearRest(center) }
                    return call.resolve(["scheduled": false])
                }
                call.resolve(["scheduled": true])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func restCancel(_ call: CAPPluginCall) {
        Task { @MainActor in
            restTurn += 1
            restCancelled = true
            clearRest(UNUserNotificationCenter.current())
            if #available(iOS 16.2, *) { endActivities() }
            call.resolve()
        }
    }

    // MARK: - Kilitli ekrandaki sayaç (Live Activity)

    @MainActor private var endedActivities: Set<String> = []

    /// Süre uygulama açıkken bittiğinde sayacı kaldırır, bildirime dokunmaz.
    @objc func restEnd(_ call: CAPPluginCall) {
        Task { @MainActor in
            if #available(iOS 16.2, *) { endActivities() }
            call.resolve()
        }
    }

    @available(iOS 16.2, *)
    @MainActor private func showActivity(_ attributes: RestAttributes, _ state: RestAttributes.ContentState) {
        let content = ActivityContent(state: state, staleDate: state.end)
        let open = Activity<RestAttributes>.activities.filter {
            !endedActivities.contains($0.id) && ($0.activityState == .active || $0.activityState == .stale)
        }
        if let same = open.first(where: {
            $0.attributes.label == attributes.label && $0.attributes.orange == attributes.orange
        }) {
            Task { await same.update(content) }
            return
        }
        endActivities()
        guard ActivityAuthorizationInfo().areActivitiesEnabled, state.end > Date() else { return }
        do { _ = try Activity.request(attributes: attributes, content: content) } catch { print(error) }
    }

    @available(iOS 16.2, *)
    @MainActor private func endActivities() {
        for activity in Activity<RestAttributes>.activities {
            endedActivities.insert(activity.id)
            Task { await activity.end(nil, dismissalPolicy: .immediate) }
        }
    }

    // MARK: - Ölçüm kâğıdının fotoğrafını okuma (telefonun içinde)

    /// image: base64 JPEG → rows: aynı hizadaki yazılar tek satırda, text: okunduğu sırayla.
    @objc func readText(_ call: CAPPluginCall) {
        guard let data = Data(base64Encoded: call.getString("image") ?? "") else { return call.reject("image") }
        DispatchQueue.global(qos: .userInitiated).async {
            let request = VNRecognizeTextRequest()
            request.recognitionLevel = .accurate
            request.usesLanguageCorrection = false
            let known = (try? request.supportedRecognitionLanguages()) ?? []
            let wanted = ["tr-TR", "en-US"].filter(known.contains)
            if !wanted.isEmpty { request.recognitionLanguages = wanted }
            do {
                try VNImageRequestHandler(data: data).perform([request])
                let found = (request.results ?? []).compactMap { seen in
                    seen.topCandidates(1).first.map { (box: seen.boundingBox, text: $0.string) }
                }
                var rows: [[(box: CGRect, text: String)]] = []
                for item in found.sorted(by: { $0.box.midY > $1.box.midY }) {
                    if let first = rows.last?.first,
                       abs(first.box.midY - item.box.midY) < min(first.box.height, item.box.height) * 0.5 {
                        rows[rows.count - 1].append(item)
                    } else {
                        rows.append([item])
                    }
                }
                let lines = rows.map { $0.sorted { $0.box.minX < $1.box.minX }.map(\.text).joined(separator: "  ") }
                call.resolve(["rows": lines.joined(separator: "\n"), "text": found.map(\.text).joined(separator: "\n")])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func buzz(_ call: CAPPluginCall) {
        AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
        call.resolve()
    }

    // MARK: - Pano (Claude ile program oluşturma)

    @objc func clipSet(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        DispatchQueue.main.async { UIPasteboard.general.string = text; call.resolve() }
    }

    /// iOS, başka uygulamadan kopyalanan metin için kullanıcıya kendisi izin sorar.
    @objc func clipGet(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(["text": UIPasteboard.general.string ?? ""]) }
    }

    private func clearRest(_ center: UNUserNotificationCenter) {
        center.removePendingNotificationRequests(withIdentifiers: [restID])
        center.removeDeliveredNotifications(withIdentifiers: [restID])
    }

    // MARK: - Apple Sağlık

    private let health = HKHealthStore()
    private let heartRate = HKQuantityType(.heartRate)
    private let energy = HKQuantityType(.activeEnergyBurned)

    private func date(_ ms: Double?) -> Date? { ms.map { Date(timeIntervalSince1970: $0 / 1000) } }

    /// Sistem izin ekranını gerektiğinde açar. Yazma izni verilip verilmediğini döner;
    /// iOS okuma izninin durumunu uygulamalara söylemez.
    @objc func healthConnect(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            return call.resolve(["available": false, "canSave": false])
        }
        Task {
            do {
                try await health.requestAuthorization(
                    toShare: [HKObjectType.workoutType()],
                    read: [HKObjectType.workoutType(), heartRate, energy])
                let ok = health.authorizationStatus(for: .workoutType()) == .sharingAuthorized
                call.resolve(["available": true, "canSave": ok])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func healthSave(_ call: CAPPluginCall) {
        guard let id = call.getString("id"),
              let start = date(call.getDouble("start")),
              let end = date(call.getDouble("end")), end > start else { return call.reject("args") }
        Task {
            do {
                // Saatte de idman başlatılmışsa aynı idmanı ikinci kez yazma.
                if try await hasOtherWorkout(from: start, to: end) {
                    try await deleteOwn(id)
                    return call.resolve(["saved": false, "other": true])
                }
                try await deleteOwn(id)
                let config = HKWorkoutConfiguration()
                config.activityType = .traditionalStrengthTraining
                config.locationType = .indoor
                let builder = HKWorkoutBuilder(healthStore: health, configuration: config, device: .local())
                try await builder.beginCollection(at: start)
                try await builder.addMetadata([HKMetadataKeyExternalUUID: id])
                try await builder.endCollection(at: end)
                _ = try await builder.finishWorkout()
                call.resolve(["saved": true])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func healthDelete(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { return call.reject("id") }
        Task {
            do { try await deleteOwn(id); call.resolve() } catch { call.reject(error.localizedDescription) }
        }
    }

    /// items: [{id, start, end}] → stats: {id: {avg, max, kcal}}. Veri yoksa alan boş kalır.
    @objc func healthStats(_ call: CAPPluginCall) {
        let items = (call.getArray("items") ?? []).compactMap { $0 as? JSObject }
        Task {
            var out = JSObject()
            for item in items {
                guard let id = item["id"] as? String,
                      let start = date((item["start"] as? NSNumber)?.doubleValue),
                      let end = date((item["end"] as? NSNumber)?.doubleValue), end > start else { continue }
                let bpm = HKUnit.count().unitDivided(by: .minute())
                var row = JSObject()
                if let s = await statistics(heartRate, [.discreteAverage, .discreteMax], start, end) {
                    if let v = s.averageQuantity()?.doubleValue(for: bpm) { row["avg"] = v }
                    if let v = s.maximumQuantity()?.doubleValue(for: bpm) { row["max"] = v }
                }
                if let s = await statistics(energy, .cumulativeSum, start, end),
                   let v = s.sumQuantity()?.doubleValue(for: .kilocalorie()) { row["kcal"] = v }
                out[id] = row
            }
            call.resolve(["stats": out])
        }
    }

    private func statistics(_ type: HKQuantityType, _ options: HKStatisticsOptions,
                            _ start: Date, _ end: Date) async -> HKStatistics? {
        await withCheckedContinuation { done in
            let range = HKQuery.predicateForSamples(withStart: start, end: end)
            health.execute(HKStatisticsQuery(quantityType: type, quantitySamplePredicate: range,
                                             options: options) { _, result, _ in done.resume(returning: result) })
        }
    }

    private func workouts(_ predicate: NSPredicate) async throws -> [HKSample] {
        try await withCheckedThrowingContinuation { done in
            health.execute(HKSampleQuery(sampleType: .workoutType(), predicate: predicate,
                                         limit: HKObjectQueryNoLimit, sortDescriptors: nil) { _, samples, error in
                if let error { done.resume(throwing: error) } else { done.resume(returning: samples ?? []) }
            })
        }
    }

    private func hasOtherWorkout(from start: Date, to end: Date) async throws -> Bool {
        let own = HKSource.default().bundleIdentifier
        return try await workouts(HKQuery.predicateForSamples(withStart: start, end: end))
            .contains { $0.sourceRevision.source.bundleIdentifier != own }
    }

    private func deleteOwn(_ id: String) async throws {
        let mine = NSCompoundPredicate(andPredicateWithSubpredicates: [
            HKQuery.predicateForObjects(from: HKSource.default()),
            HKQuery.predicateForObjects(withMetadataKey: HKMetadataKeyExternalUUID, allowedValues: [id])
        ])
        let found = try await workouts(mine)
        if !found.isEmpty { try await health.delete(found) }
    }
}

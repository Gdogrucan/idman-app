import SwiftUI
import Capacitor

final class IdmanViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(IdmanPlugin())
        // Sayfa yüklenirken ve kenardan çekilince görünen zemin, uygulamanın zeminiyle aynı olsun.
        let back = UIColor { $0.userInterfaceStyle == .dark ? .black : UIColor(red: 0.949, green: 0.949, blue: 0.969, alpha: 1) }
        view.backgroundColor = back
        webView?.isOpaque = false
        webView?.backgroundColor = back
        webView?.scrollView.backgroundColor = back
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        IdmanViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

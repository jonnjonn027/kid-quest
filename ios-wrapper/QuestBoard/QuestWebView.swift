import SwiftUI
import WebKit

struct QuestWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let webView = WKWebView()
        webView.scrollView.bounces = false
        webView.backgroundColor = .clear
        webView.isOpaque = false

        if let indexURL = Bundle.main.url(forResource: "index", withExtension: "html") {
            let accessURL = indexURL.deletingLastPathComponent()
            webView.loadFileURL(indexURL, allowingReadAccessTo: accessURL)
        }

        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

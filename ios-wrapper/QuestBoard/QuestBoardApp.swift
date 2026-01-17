import SwiftUI

@main
struct QuestBoardApp: App {
    var body: some Scene {
        WindowGroup {
            QuestWebView()
                .ignoresSafeArea()
        }
    }
}

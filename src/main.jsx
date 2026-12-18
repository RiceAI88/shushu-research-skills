import {startAnalytics} from './analytics';
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { SiteMotion } from "./components/SiteMotion";
import "antd/dist/reset.css";
import "./styles/tokens.css";
import "./styles.css";
import "./indigo.css";
import "./styles/atlas.css";
import "./styles/weekly.css";
import "./styles/studio.css";
class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main style={{ padding: 32 }}>
        <h1>页面暂时无法显示 / Unable to display the page</h1>
        <p>请刷新页面后重试。 / Please refresh and try again.</p>
        <a href="https://github.com/RiceAI88/shushu-research-skills">
          GitHub
        </a>
      </main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <SiteMotion><App /></SiteMotion>
  </ErrorBoundary>,
);

startAnalytics();

import React, { useState } from "react";
import Layout from "./components/Layout";

/**
 * App.jsx — Root component. Renders Layout.
 * All tab logic is self-contained inside Layout and its children.
 */
function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Layout />
    </div>
  );
}

export default App;
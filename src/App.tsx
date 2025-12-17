import { ReactFlowProvider } from "@xyflow/react";
import WorkflowBuilderInner from "./pages/WorkflowBuilderInner";
import { Toaster } from "./components/ui/toaster";

function App() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilderInner />
      <Toaster />
    </ReactFlowProvider>
  );
}

export default App;

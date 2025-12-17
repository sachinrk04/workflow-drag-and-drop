import type { WorkflowDefinition } from "../types/workflow";
import { Button } from "./ui/button";
import { Loader2, Save } from "lucide-react";

interface HeaderProps {
  workflow: WorkflowDefinition;
  saving: boolean;
  handleSaveWorkflow: () => void;
  WORKFLOW_ID: string;
}

const Header = ({
  workflow,
  saving,
  handleSaveWorkflow,
  WORKFLOW_ID,
}: HeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Workflow Builder</h1>
        <p className="text-sm text-gray-500 mt-1">
          Untitled Workflow ID: {WORKFLOW_ID}
        </p>
      </div>
      <Button
        onClick={handleSaveWorkflow}
        disabled={saving || !workflow}
        className="gap-2"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Workflow
          </>
        )}
      </Button>
    </header>
  );
};

export default Header;

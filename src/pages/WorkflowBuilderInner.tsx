import React, { useState, useEffect, useCallback } from "react";
import { WorkflowCanvas } from "../components/WorkflowCanvas";
import { NodePalette } from "../components/NodePalette";
import { NodeConfiguration } from "../components/NodeConfiguration";
import { toast } from "sonner";
import { workflowApi } from "../services/api";
import type {
  WorkflowDefinition,
  NodeDetails,
  NodeType,
} from "../types/workflow";
import type { Node, Edge } from "@xyflow/react";
import { Loader2 } from "lucide-react";
import Header from "../components/Header";

const WORKFLOW_ID = "twflow_b210db0a85";

const WorkflowBuilderInner: React.FC = () => {
  const [workflow, setWorkflow] = useState<WorkflowDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);

  useEffect(() => {
    const loadWorkflow = async () => {
      try {
        setLoading(true);
        const response = await workflowApi.getWorkflow(WORKFLOW_ID);
        setWorkflow(response.definition);
        toast.success("Workflow loaded successfully");
      } catch (error: any) {
        toast.error(`Failed to load workflow: ${error.message}`);
        console.error("Error loading workflow:", error);
      } finally {
        setLoading(false);
      }
    };

    loadWorkflow();
  }, []);

  const handleNodesChange = useCallback(
    (nodes: Node[]) => {
      if (!workflow) return;

      const updatedNodes = nodes.map((node) => ({
        nodeId: node.id,
        nodeType: (node.data.nodeType as NodeType) || "activity",
        nodeName: (node.data.nodeName as string) || "",
        params: (node.data.params as Record<string, any>) || {},
      }));

      setWorkflow((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          nodes: updatedNodes,
        };
      });
    },
    [workflow]
  );

  const handleEdgesChange = useCallback(
    (edges: Edge[]) => {
      if (!workflow) return;

      const updatedEdges = edges.map((edge) => ({
        edgeId: edge.id,
        sourceNodeId: edge.source || "",
        targetNodeId: edge.target || "",
        edgeType: (edge.type as string) || "default",
      }));

      setWorkflow((prev: any) => {
        if (!prev) return null;
        return {
          ...prev,
          edges: updatedEdges,
        };
      });
    },
    [workflow]
  );

  const handleNodeClick = useCallback((node: Node) => {
    setSelectedNode(node);
    setConfigDialogOpen(true);
  }, []);

  const handleNodeSelect = useCallback(async (nodeName: string) => {
    try {
      const nodeDetails: NodeDetails = await workflowApi.getNodeDetails(
        nodeName
      );

      let nodeType: NodeType = "activity";
      if (nodeDetails.type === "trigger") {
        nodeType = "trigger";
      } else if (nodeDetails.type === "controller") {
        nodeType = "controller";
      }

      const newNodeId = `node_${Date.now()}`;

      setWorkflow((prev) => {
        const newNode = {
          nodeId: newNodeId,
          nodeType: nodeType as NodeType,
          nodeName: nodeName as string,
          params: {} as Record<string, any>,
        };

        if (!prev) {
          return {
            workflowName: "New Workflow",
            nodes: [newNode],
            edges: [],
          };
        }
        return {
          ...prev,
          nodes: [...prev.nodes, newNode],
        };
      });

      toast.success(`Added ${nodeName} to workflow`);
    } catch (error: any) {
      toast.error(`Failed to add node: ${error.message}`);
    }
  }, []);

  const handleNodeAdd = useCallback(
    async (
      nodeName: string,
      _position: { x: number; y: number },
      nodeId: string
    ) => {
      try {
        const nodeDetails: NodeDetails = await workflowApi.getNodeDetails(
          nodeName
        );

        let nodeType: NodeType = "activity";
        if (nodeDetails.type === "trigger") {
          nodeType = "trigger";
        } else if (nodeDetails.type === "controller") {
          nodeType = "controller";
        }

        setWorkflow((prev) => {
          const newNode = {
            nodeId: nodeId,
            nodeType: nodeType as NodeType,
            nodeName: nodeName as string,
            params: {} as Record<string, any>,
          };

          if (!prev) {
            return {
              workflowName: "New Workflow",
              nodes: [newNode],
              edges: [],
            };
          }
          return {
            ...prev,
            nodes: [...prev.nodes, newNode],
          };
        });

        toast.success(`Added ${nodeName} to workflow`);
      } catch (error: any) {
        toast.error(`Failed to add node: ${error.message}`);
        console.error("Error adding node:", error);
      }
    },
    []
  );

  const handleSaveNodeConfig = useCallback(
    (nodeId: string, params: Record<string, any>) => {
      setWorkflow((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          nodes: prev.nodes.map((node) =>
            node.nodeId === nodeId ? { ...node, params } : node
          ),
        };
      });

      toast.success("Node configuration saved");
    },
    []
  );

  const handleSaveWorkflow = useCallback(async () => {
    if (!workflow) {
      toast.error("No workflow to save");
      return;
    }

    try {
      setSaving(true);
      const updatePayload = {
        workflowName: "Updated Email Processing Workflow",
        nodes: workflow.nodes,
        edges: workflow.edges.map((edge) => ({
          edgeId: edge.edgeName,
          sourceNodeId: edge.fromNodeId,
          targetNodeId: edge.toNodeId,
        })),
      };

      await workflowApi.updateWorkflow(WORKFLOW_ID, updatePayload);
      toast.success("Workflow saved successfully");
    } catch (error: any) {
      toast.error(`Failed to save workflow: ${error.message}`);
      console.error("Error saving workflow:", error);
    } finally {
      setSaving(false);
    }
  }, [workflow]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <Header
        workflow={workflow as WorkflowDefinition}
        saving={saving}
        handleSaveWorkflow={handleSaveWorkflow}
        WORKFLOW_ID={WORKFLOW_ID}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-80 bg-white border-r border-gray-200 flex-shrink-0">
          <NodePalette onNodeSelect={handleNodeSelect} />
        </div>

        <div className="flex-1 relative">
          <WorkflowCanvas
            workflow={workflow}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onNodeClick={handleNodeClick}
            onNodeAdd={handleNodeAdd}
          />
        </div>
      </div>

      <NodeConfiguration
        node={selectedNode}
        open={configDialogOpen}
        onOpenChange={setConfigDialogOpen}
        onSave={handleSaveNodeConfig}
      />
    </div>
  );
};

export default WorkflowBuilderInner;

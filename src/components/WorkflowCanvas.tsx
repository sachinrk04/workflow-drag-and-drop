import React, { useCallback, useEffect, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
} from "@xyflow/react";
import type { Node, Edge, Connection, NodeTypes } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { WorkflowDefinition } from "../types/workflow";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Play, Settings, GitBranch, Zap } from "lucide-react";

interface WorkflowCanvasProps {
  workflow: WorkflowDefinition | null;
  onNodesChange: (nodes: Node[]) => void;
  onEdgesChange: (edges: Array<Edge & { type: string }>) => void;
  onNodeClick?: (node: Node) => void;
  onNodeAdd?: (
    nodeName: string,
    position: { x: number; y: number },
    nodeId: string
  ) => void;
}

const WorkflowNode = ({ data }: { data: any }) => {
  const nodeTypeColors = {
    trigger: "bg-blue-500",
    activity: "bg-green-500",
    controller: "bg-purple-500",
  };

  const nodeTypeIcons = {
    trigger: Play,
    activity: Settings,
    controller: GitBranch,
  };

  const Icon =
    nodeTypeIcons[data.nodeType as keyof typeof nodeTypeIcons] || Zap;
  const colorClass =
    nodeTypeColors[data.nodeType as keyof typeof nodeTypeColors] ||
    "bg-gray-500";

  return (
    <Card className="px-4 py-3 min-w-[180px] shadow-lg border-2">
      <div className="flex items-center gap-2 mb-2">
        <div className={`${colorClass} p-1.5 rounded text-white`}>
          <Icon size={14} />
        </div>
        <Badge variant="outline" className="text-xs">
          {data.nodeType}
        </Badge>
      </div>
      <div className="font-semibold text-sm mb-1 truncate">{data.nodeName}</div>
      {data.nodeType !== "trigger" && (
        <Handle
          type="target"
          position={Position.Top}
          className="!bg-blue-500 !w-3 !h-3"
        />
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-blue-500 !w-3 !h-3"
      />
    </Card>
  );
};

const nodeTypes: NodeTypes = {
  workflowNode: WorkflowNode,
};

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  workflow,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onNodeAdd,
}) => {
  const reactFlowInstance = React.useRef<any>(null);
  const initialNodes = useMemo(() => {
    if (!workflow?.nodes) return [];

    return Object.values(workflow?.nodes || {}).map(
      (node: any, index: number) => ({
        id: node.nodeId,
        type: "workflowNode",
        position: {
          x: (index % 4) * 250 + 100,
          y: Math.floor(index / 4) * 150 + 100,
        },
        data: {
          nodeId: node.nodeId,
          nodeType: node.nodeType,
          nodeName: node.nodeName,
          params: node.params,
        },
      })
    );
  }, [workflow]);
  const initialEdges = useMemo(() => {
    if (!workflow?.edges) return [];
    return workflow.edges.map((edge) => ({
      id: edge.edgeName,
      source: edge.fromNodeId,
      target: edge.toNodeId,
      type: "smoothstep",
      animated: true,
    }));
  }, [workflow]);

  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);
  const pendingPositions = React.useRef<Map<string, { x: number; y: number }>>(
    new Map()
  );

  useEffect(() => {
    setNodes((currentNodes) => {
      const workflowNodes = initialNodes.map((node) => {
        const pendingPosition = pendingPositions.current.get(node.id);
        if (pendingPosition) {
          pendingPositions.current.delete(node.id);
          return {
            ...node,
            position: pendingPosition,
          };
        }
        return {
          ...node,
          position:
            currentNodes.find((n) => n.id === node.id)?.position ||
            node.position,
        };
      });
      return workflowNodes;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setEdges(initialEdges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChangeInternal(changes);
      const updatedNodes = nodes.map((node) => {
        const change = changes.find((c: any) => c.id === node.id);
        if (change && change.type === "position" && change.position) {
          return { ...node, position: change.position };
        }
        return node;
      });
      onNodesChange(updatedNodes);
    },
    [nodes, onNodesChangeInternal, onNodesChange]
  );

  const handleEdgesChange = useCallback(
    (changes: any) => {
      onEdgesChangeInternal(changes);
      const updatedEdges = edges.map((edge) => {
        const change = changes.find((c: any) => c.id === edge.id);
        if (change) {
          return { ...edge, ...change };
        }
        return edge;
      });
      const typedEdges = updatedEdges.map((e) => ({
        ...e,
        type: e.type || "smoothstep",
      })) as Array<Edge & { type: string }>;
      onEdgesChange(typedEdges);
    },
    [edges, onEdgesChangeInternal, onEdgesChange]
  );

  const onConnect = useCallback(
    (params: Connection) => {
      const targetNode = nodes.find((n) => n.id === params.target);
      if (targetNode?.data.nodeType === "trigger") {
        return;
      }

      const newEdge: Edge = {
        id: `edge_${Date.now()}`,
        source: params.source!,
        target: params.target!,
        type: "smoothstep",
        animated: true,
      };

      const updatedEdges = addEdge(newEdge, edges);
      const typedEdgesForState = updatedEdges.map((e) => ({
        ...e,
        type: e.type || "smoothstep",
      }));
      setEdges(typedEdgesForState as any);
      const typedEdges = updatedEdges.map((e) => ({
        ...e,
        type: e.type || "smoothstep",
      })) as Array<Edge & { type: string }>;
      onEdgesChange(typedEdges);
    },
    [nodes, edges, setEdges, onEdgesChange]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick?.(node);
    },
    [onNodeClick]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const nodeName = event.dataTransfer.getData("application/reactflow");

      if (!nodeName || !onNodeAdd || !reactFlowInstance.current) return;

      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const nodeId = `node_${Date.now()}`;
      pendingPositions.current.set(nodeId, position);

      onNodeAdd(nodeName, position, nodeId);
    },
    [onNodeAdd]
  );

  const handleInit = useCallback((instance: any) => {
    reactFlowInstance.current = instance;
  }, []);

  console.log("edges---->", edges);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onInit={handleInit}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gray-50"
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};

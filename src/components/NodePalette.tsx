import React, { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Play, Settings, GitBranch, Loader2 } from "lucide-react";
import { workflowApi } from "../services/api";
import type { NodeListResponse } from "../types/workflow";

interface NodePaletteProps {
  onNodeSelect: (nodeName: string) => void;
}

export const NodePalette: React.FC<NodePaletteProps> = ({ onNodeSelect }) => {
  const [nodes, setNodes] = useState<NodeListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        setLoading(true);
        const data = await workflowApi.getNodes();
        setNodes(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to load nodes");
        console.error("Error fetching nodes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNodes();
  }, []);

  const renderNodeList = (
    title: string,
    items: string[],
    icon: React.ReactNode,
    color: string
  ) => {
    if (!items || items.length === 0) return null;

    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          {icon}
          <h3 className="font-semibold text-sm text-gray-700">{title}</h3>
          <Badge variant="secondary" className="text-xs">
            {items.length}
          </Badge>
        </div>
        <div className="space-y-2">
          {items.map((nodeName) => (
            <Card
              key={nodeName}
              className="p-3 cursor-move hover:bg-gray-50 transition-colors border border-gray-200"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("application/reactflow", nodeName);
                e.dataTransfer.effectAllowed = "move";
              }}
              onClick={() => onNodeSelect(nodeName)}
            >
              <div className="flex items-center gap-2">
                <div className={`${color} p-1 rounded`}>{icon}</div>
                <span className="text-sm font-medium text-gray-800 truncate">
                  {nodeName}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-sm text-red-600">Error: {error}</div>;
  }

  return (
    <div className="h-full overflow-y-auto p-4 bg-white border-r border-gray-200">
      <h2 className="text-lg font-bold mb-4 text-gray-900">Node Palette</h2>

      {nodes?.triggers &&
        renderNodeList(
          "Triggers",
          nodes.triggers.items,
          <Play size={16} className="text-blue-500" />,
          "bg-blue-100"
        )}

      {nodes?.activities &&
        renderNodeList(
          "Activities",
          nodes.activities.items,
          <Settings size={16} className="text-green-500" />,
          "bg-green-100"
        )}

      {nodes?.controllers &&
        renderNodeList(
          "Controllers",
          nodes.controllers.items,
          <GitBranch size={16} className="text-purple-500" />,
          "bg-purple-100"
        )}

      {nodes?.items && (
        <div className="mb-6">
          <h3 className="font-semibold text-sm text-gray-700 mb-3">
            {nodes.type === "triggers"
              ? "Triggers"
              : nodes.type === "activities"
              ? "Activities"
              : "Controllers"}
          </h3>
          <div className="space-y-2">
            {nodes.items.map((nodeName) => (
              <Card
                key={nodeName}
                className="p-3 cursor-move hover:bg-gray-50 transition-colors border border-gray-200"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("application/reactflow", nodeName);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onClick={() => onNodeSelect(nodeName)}
              >
                <span className="text-sm font-medium text-gray-800">
                  {nodeName}
                </span>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

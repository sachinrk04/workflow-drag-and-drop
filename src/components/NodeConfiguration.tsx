/* eslint-disable no-case-declarations */
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";
import { workflowApi } from "../services/api";
import type { NodeDetails, ParamDefinition } from "../types/workflow";
import type { Node } from "@xyflow/react";

interface NodeConfigurationProps {
  node: Node | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (nodeId: string, params: Record<string, any>) => void;
}

const renderParamInput = (
  key: string,
  param: ParamDefinition,
  value: any,
  onChange: (value: any) => void,
  depth: number = 0
): React.ReactNode => {
  const indent = depth * 20;

  switch (param.type) {
    case "text":
    case "url":
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label htmlFor={key} className="text-sm font-medium">
            {key}
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {param.hint && (
            <p className="text-xs text-gray-500 mb-1">{param.hint}</p>
          )}
          <Input
            id={key}
            type={param.type === "url" ? "url" : "text"}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={param.hint}
            required={param.isRequired}
          />
        </div>
      );

    case "dropdown":
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label htmlFor={key} className="text-sm font-medium">
            {key}
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Select
            value={value || ""}
            onValueChange={onChange}
            required={param.isRequired}
          >
            <SelectTrigger id={key}>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {param.allowedValues?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );

    case "list":
      const listValue = Array.isArray(value) ? value : [];
      const listElementType =
        param.elementType || (param.options && param.options[0]);
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label className="text-sm font-medium">
            {key}
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {param.hint && (
            <p className="text-xs text-gray-500 mb-1">{param.hint}</p>
          )}
          <div className="space-y-2">
            {listValue.map((item: any, index: number) => (
              <div key={index} className="flex gap-2">
                {listElementType &&
                  renderParamInput(
                    `${key}[${index}]`,
                    listElementType,
                    item,
                    (newValue) => {
                      const newList = [...listValue];
                      newList[index] = newValue;
                      onChange(newList);
                    },
                    depth + 1
                  )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newList = listValue.filter(
                      (_: any, i: number) => i !== index
                    );
                    onChange(newList);
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const newList = [...listValue, ""];
                onChange(newList);
              }}
            >
              Add Item
            </Button>
          </div>
        </div>
      );

    case "query_filter":
      return (
        <div
          key={key}
          className="mb-4 border-l-2 border-gray-200 pl-4"
          style={{ marginLeft: `${indent}px` }}
        >
          <Label className="text-sm font-medium mb-2 block">
            {key} (Query Filter)
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <div className="space-y-3">
            {param.fieldName &&
              renderParamInput(
                `${key}.fieldName`,
                param.fieldName,
                value?.fieldName,
                (newValue) => onChange({ ...value, fieldName: newValue }),
                depth + 1
              )}
            {param.operator &&
              renderParamInput(
                `${key}.operator`,
                param.operator,
                value?.operator,
                (newValue) => onChange({ ...value, operator: newValue }),
                depth + 1
              )}
            {param.value &&
              renderParamInput(
                `${key}.value`,
                param.value,
                value?.value,
                (newValue) => onChange({ ...value, value: newValue }),
                depth + 1
              )}
          </div>
        </div>
      );

    case "rename_column":
      return (
        <div
          key={key}
          className="mb-4 border-l-2 border-gray-200 pl-4"
          style={{ marginLeft: `${indent}px` }}
        >
          <Label className="text-sm font-medium mb-2 block">
            {key} (Rename Column)
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <div className="space-y-3">
            {param.oldValue &&
              renderParamInput(
                `${key}.oldValue`,
                param.oldValue,
                value?.oldValue,
                (newValue) => onChange({ ...value, oldValue: newValue }),
                depth + 1
              )}
            {param.newValue &&
              renderParamInput(
                `${key}.newValue`,
                param.newValue,
                value?.newValue,
                (newValue) => onChange({ ...value, newValue: newValue }),
                depth + 1
              )}
          </div>
        </div>
      );

    case "dataclass":
    case "condition":
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label htmlFor={key} className="text-sm font-medium">
            {key}
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {param.hint && (
            <p className="text-xs text-gray-500 mb-1">{param.hint}</p>
          )}
          <Textarea
            id={key}
            value={
              typeof value === "string"
                ? value
                : JSON.stringify(value || {}, null, 2)
            }
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                onChange(parsed);
              } catch {
                onChange(e.target.value);
              }
            }}
            placeholder="Enter JSON string"
            rows={4}
            required={param.isRequired}
          />
        </div>
      );

    case "edge_input":
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label className="text-sm font-medium">
            {key}
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {param.hint && (
            <p className="text-xs text-gray-500 mb-1">{param.hint}</p>
          )}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
            This parameter will receive input from the previous node in the
            workflow.
          </div>
        </div>
      );

    case "edge_output":
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label className="text-sm font-medium">
            {key}
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {param.hint && (
            <p className="text-xs text-gray-500 mb-1">{param.hint}</p>
          )}
          <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
            This parameter will output data to the next node in the workflow.
          </div>
        </div>
      );

    case "base":
      if (param.options && param.options.length > 0) {
        return renderParamInput(key, param.options[0], value, onChange, depth);
      }
      return null;

    default:
      return (
        <div key={key} className="mb-4" style={{ marginLeft: `${indent}px` }}>
          <Label className="text-sm font-medium">
            {key} ({param.type})
            {param.isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Textarea
            value={
              typeof value === "string" ? value : JSON.stringify(value || {})
            }
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                onChange(parsed);
              } catch {
                onChange(e.target.value);
              }
            }}
            rows={3}
            placeholder="Enter value"
          />
        </div>
      );
  }
};

export const NodeConfiguration: React.FC<NodeConfigurationProps> = ({
  node,
  open,
  onOpenChange,
  onSave,
}) => {
  const [nodeDetails, setNodeDetails] = useState<NodeDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (node && open) {
      const fetchNodeDetails = async () => {
        try {
          setLoading(true);
          setError(null);
          const details = await workflowApi.getNodeDetails(
            node.data.nodeName as string
          );
          setNodeDetails(details);
          setParams(node.data.params || {});
        } catch (err: any) {
          setError(err.message || "Failed to load node details");
          console.error("Error fetching node details:", err);
        } finally {
          setLoading(false);
        }
      };

      fetchNodeDetails();
    }
  }, [node, open]);

  const handleSave = () => {
    if (node) {
      onSave(node.id, params);
      onOpenChange(false);
    }
  };

  const handleParamChange = (key: string, value: any) => {
    setParams((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (!node) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Configure Node: {String(node.data.nodeName)}
          </DialogTitle>
          <DialogDescription>
            Node Type: {String(node.data.nodeType)} | Node ID: {node.id}
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded text-sm text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && nodeDetails && (
          <div className="space-y-4 py-4">
            {Object.entries(nodeDetails.params).map(([key, param]) =>
              renderParamInput(key, param, params[key], (value) =>
                handleParamChange(key, value)
              )
            )}

            {Object.keys(nodeDetails.params).length === 0 && (
              <p className="text-sm text-gray-500 italic">
                This node has no configurable parameters.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Changes</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

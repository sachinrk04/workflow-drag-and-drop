export type NodeType = "trigger" | "activity" | "controller";

export interface Node {
    nodeId: string;
    nodeType: NodeType;
    nodeName: string;
    params: Record<string, any>;
}

export interface Edge {
    edgeName: string;
    fromNodeId: string;
    toNodeId: string;
    edgeType?: string;
}

export interface WorkflowDefinition {
    workflowId?: string;
    workflowName: string;
    nodes: Node[];
    edges: Edge[];
    createdAt?: string;
    updatedAt?: string;
}

export interface WorkflowResponse {
    workflowId: string;
    definition: WorkflowDefinition;
}

export interface NodeListResponse {
    activities?: {
        count: number;
        items: string[];
    };
    controllers?: {
        count: number;
        items: string[];
    };
    triggers?: {
        count: number;
        items: string[];
    };
    totalCount?: number;
    type?: string;
    count?: number;
    items?: string[];
}

export interface NodeDetails {
    name: string;
    type: "activity" | "trigger" | "controller";
    params: Record<string, ParamDefinition>;
    error?: string;
}

export interface ParamDefinition {
    type: string;
    hint?: string;
    isRequired?: boolean;
    allowedValues?: string[];
    options?: ParamDefinition[];
    elementType?: ParamDefinition;
    fieldName?: ParamDefinition;
    operator?: ParamDefinition;
    value?: ParamDefinition;
    oldValue?: ParamDefinition;
    newValue?: ParamDefinition;
    dataclassDict?: ParamDefinition;
}

export interface UpdateWorkflowResponse {
    workflowId: string;
    message: string;
    updatedAt: string;
}

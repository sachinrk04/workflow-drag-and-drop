import axios from "axios";
import type {
    WorkflowResponse,
    // WorkflowDefinition,
    NodeListResponse,
    NodeDetails,
    UpdateWorkflowResponse,
} from "../types/workflow";

const API_BASE_URL = "https://rubik.valyx.com";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.data?.detail) {
            error.message = error.response.data.detail;
        } else if (error.response?.data?.error) {
            error.message = error.response.data.error;
        } else {
            error.message = "An unexpected error occurred";
        }
        return Promise.reject(error);
    }
);

export const workflowApi = {
    async getWorkflow(workflowId: string): Promise<WorkflowResponse> {
        const response = await api.get<WorkflowResponse>(`/workflows/${workflowId}`);
        return response.data;
    },

    async updateWorkflow(workflowId: string, definition: any): Promise<UpdateWorkflowResponse> {
        const response = await api.put<UpdateWorkflowResponse>(`/workflow/update/${workflowId}`, definition);
        return response.data;
    },

    async getNodes(nodeType?: "activities" | "controllers" | "triggers"): Promise<NodeListResponse> {
        const params = nodeType ? {node_type: nodeType} : {};
        const response = await api.get<NodeListResponse>("/nodes", {params});
        return response.data;
    },

    async getNodeDetails(nodeName: string): Promise<NodeDetails> {
        const response = await api.get<NodeDetails>(`/nodeDetails/${nodeName}`);
        return response.data;
    },
};

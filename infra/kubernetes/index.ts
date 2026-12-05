import * as pulumi from "@pulumi/pulumi";
import * as k8s from "@pulumi/kubernetes";

const config = new pulumi.Config();
const image = config.require("image");
const namespaceName = config.get("namespace") ?? "science-tracker";
const replicas = config.getNumber("replicas") ?? 2;

const appLabels = { app: "science-innovation-tracker" };

const appNamespace = new k8s.core.v1.Namespace("science-tracker-namespace", {
  metadata: {
    name: namespaceName,
  },
});

const deployment = new k8s.apps.v1.Deployment("science-tracker", {
  metadata: {
    name: "science-tracker",
    namespace: appNamespace.metadata.name,
    labels: appLabels,
  },
  spec: {
    replicas,
    selector: { matchLabels: appLabels },
    template: {
      metadata: { labels: appLabels },
      spec: {
        containers: [
          {
            name: "app",
            image,
            imagePullPolicy: "IfNotPresent",
            ports: [{ name: "http", containerPort: 3000 }],
            readinessProbe: {
              httpGet: { path: "/healthz", port: 3000 },
              periodSeconds: 5,
              timeoutSeconds: 2,
            },
            livenessProbe: {
              httpGet: { path: "/healthz", port: 3000 },
              initialDelaySeconds: 10,
              periodSeconds: 10,
              timeoutSeconds: 2,
            },
            resources: {
              requests: { cpu: "100m", memory: "128Mi" },
              limits: { cpu: "500m", memory: "512Mi" },
            },
          },
        ],
      },
    },
  },
});

const service = new k8s.core.v1.Service("science-tracker-service", {
  metadata: {
    name: "science-tracker",
    namespace: appNamespace.metadata.name,
  },
  spec: {
    type: "ClusterIP",
    selector: appLabels,
    ports: [{ name: "http", port: 80, targetPort: 3000 }],
  },
});

export const namespace = appNamespace.metadata.name;
export const deploymentName = deployment.metadata.name;
export const serviceName = service.metadata.name;

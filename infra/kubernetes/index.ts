import * as pulumi from "@pulumi/pulumi";
import * as k8s from "@pulumi/kubernetes";

const config = new pulumi.Config();
const frontendImage = config.require("frontendImage");
const backendImage = config.require("backendImage");
const namespaceName = config.get("namespace") ?? "science-tracker";
const ingressClassName = config.get("ingressClassName") ?? "traefik";

function getReplicaCount(key: string, defaultValue: number): number {
  const count = config.getNumber(key) ?? defaultValue;

  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`${key} must be a positive integer.`);
  }

  return count;
}

const frontendReplicas = getReplicaCount("frontendReplicas", 2);
const backendReplicas = getReplicaCount("backendReplicas", 1);

const appNamespace = new k8s.core.v1.Namespace("science-tracker-namespace", {
  metadata: {
    name: namespaceName,
  },
});

const frontendLabels = {
  app: "science-innovation-tracker",
  component: "frontend",
};
const backendLabels = {
  app: "science-innovation-tracker",
  component: "backend",
};

const frontendDeployment = new k8s.apps.v1.Deployment("science-tracker-frontend", {
  metadata: {
    name: "science-tracker-frontend",
    namespace: appNamespace.metadata.name,
    labels: frontendLabels,
  },
  spec: {
    replicas: frontendReplicas,
    selector: { matchLabels: frontendLabels },
    template: {
      metadata: { labels: frontendLabels },
      spec: {
        containers: [
          {
            name: "frontend",
            image: frontendImage,
            imagePullPolicy: "IfNotPresent",
            ports: [{ name: "http", containerPort: 8080 }],
            readinessProbe: {
              httpGet: { path: "/healthz", port: "http" },
              periodSeconds: 5,
              timeoutSeconds: 2,
            },
            livenessProbe: {
              httpGet: { path: "/healthz", port: "http" },
              initialDelaySeconds: 10,
              periodSeconds: 10,
              timeoutSeconds: 2,
            },
            resources: {
              requests: { cpu: "50m", memory: "64Mi" },
              limits: { cpu: "250m", memory: "128Mi" },
            },
          },
        ],
      },
    },
  },
});

const backendDeployment = new k8s.apps.v1.Deployment(
  "science-tracker-backend",
  {
    metadata: {
      name: "science-tracker-backend",
      namespace: appNamespace.metadata.name,
      labels: backendLabels,
    },
    spec: {
      replicas: backendReplicas,
      selector: { matchLabels: backendLabels },
      template: {
        metadata: { labels: backendLabels },
        spec: {
          containers: [
            {
              name: "backend",
              image: backendImage,
              imagePullPolicy: "IfNotPresent",
              ports: [{ name: "http", containerPort: 3000 }],
              readinessProbe: {
                httpGet: { path: "/healthz", port: "http" },
                periodSeconds: 5,
                timeoutSeconds: 2,
              },
              livenessProbe: {
                httpGet: { path: "/healthz", port: "http" },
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
  },
  {
    // Let the HPA manage backend replicas after Pulumi creates the initial pod.
    ignoreChanges: ["spec.replicas"],
  },
);

const backendAutoscaler = new k8s.autoscaling.v2.HorizontalPodAutoscaler(
  "science-tracker-backend-autoscaler",
  {
    metadata: {
      name: "science-tracker-backend",
      namespace: appNamespace.metadata.name,
    },
    spec: {
      scaleTargetRef: {
        apiVersion: "apps/v1",
        kind: "Deployment",
        name: backendDeployment.metadata.name,
      },
      minReplicas: 1,
      maxReplicas: 2,
      metrics: [
        {
          type: "Resource",
          resource: {
            name: "cpu",
            target: {
              type: "Utilization",
              averageUtilization: 50,
            },
          },
        },
      ],
      behavior: {
        scaleDown: {
          // Shorten the default wait so the demo can show scale-down promptly.
          stabilizationWindowSeconds: 60,
        },
      },
    },
  },
);

const frontendService = new k8s.core.v1.Service("science-tracker-frontend-service", {
  metadata: {
    name: "frontend",
    namespace: appNamespace.metadata.name,
  },
  spec: {
    type: "ClusterIP",
    selector: frontendLabels,
    ports: [{ name: "http", port: 80, targetPort: "http" }],
  },
});

const backendService = new k8s.core.v1.Service("science-tracker-backend-service", {
  metadata: {
    name: "backend",
    namespace: appNamespace.metadata.name,
  },
  spec: {
    type: "ClusterIP",
    selector: backendLabels,
    ports: [{ name: "http", port: 3000, targetPort: "http" }],
  },
});

const ingress = new k8s.networking.v1.Ingress("science-tracker-ingress", {
  metadata: {
    name: "science-tracker",
    namespace: appNamespace.metadata.name,
  },
  spec: {
    ingressClassName,
    rules: [
      {
        http: {
          paths: [
            {
              path: "/api",
              pathType: "Prefix",
              backend: {
                service: {
                  name: backendService.metadata.name,
                  port: { number: 3000 },
                },
              },
            },
            {
              path: "/",
              pathType: "Prefix",
              backend: {
                service: {
                  name: frontendService.metadata.name,
                  port: { number: 80 },
                },
              },
            },
          ],
        },
      },
    ],
  },
});

export const namespace = appNamespace.metadata.name;
export const frontendDeploymentName = frontendDeployment.metadata.name;
export const backendDeploymentName = backendDeployment.metadata.name;
export const backendAutoscalerName = backendAutoscaler.metadata.name;
export const frontendServiceName = frontendService.metadata.name;
export const backendServiceName = backendService.metadata.name;
export const ingressName = ingress.metadata.name;

{{/*
Expand the name of the chart.
*/}}
{{- define "sih-health-platform.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
We truncate at 63 chars because some Kubernetes name fields are limited to this (by the DNS naming spec).
If release name contains chart name it will be used as a full name.
*/}}
{{- define "sih-health-platform.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Create chart name and version as used by the chart label.
*/}}
{{- define "sih-health-platform.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Common labels
*/}}
{{- define "sih-health-platform.labels" -}}
helm.sh/chart: {{ include "sih-health-platform.chart" . }}
{{ include "sih-health-platform.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: {{ .Values.app.name }}
app.kubernetes.io/instance: {{ .Release.Name }}
environment: {{ .Values.global.environment }}
{{- with .Values.app.labels }}
{{- toYaml . | nindent 0 }}
{{- end }}
{{- end }}

{{/*
Selector labels
*/}}
{{- define "sih-health-platform.selectorLabels" -}}
app.kubernetes.io/name: {{ include "sih-health-platform.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Create the name of the service account to use
*/}}
{{- define "sih-health-platform.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "sih-health-platform.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{/*
Create the name of the cluster role to use
*/}}
{{- define "sih-health-platform.clusterRoleName" -}}
{{- printf "%s-cluster-role" (include "sih-health-platform.fullname" .) }}
{{- end }}

{{/*
Create the name of the cluster role binding to use
*/}}
{{- define "sih-health-platform.clusterRoleBindingName" -}}
{{- printf "%s-cluster-role-binding" (include "sih-health-platform.fullname" .) }}
{{- end }}

{{/*
Create the name of the role to use
*/}}
{{- define "sih-health-platform.roleName" -}}
{{- printf "%s-role" (include "sih-health-platform.fullname" .) }}
{{- end }}

{{/*
Create the name of the role binding to use
*/}}
{{- define "sih-health-platform.roleBindingName" -}}
{{- printf "%s-role-binding" (include "sih-health-platform.fullname" .) }}
{{- end }}

{{/*
Generate certificates
*/}}
{{- define "sih-health-platform.gen-certs" -}}
{{- $ca := genCA "sih-health-platform-ca" 365 }}
{{- $cert := genSignedCert (include "sih-health-platform.fullname" .) nil (list (printf "%s.%s" (include "sih-health-platform.fullname" .) .Release.Namespace) (printf "%s.%s.svc" (include "sih-health-platform.fullname" .) .Release.Namespace)) 365 $ca }}
tls.crt: {{ $cert.Cert | b64enc }}
tls.key: {{ $cert.Key | b64enc }}
ca.crt: {{ $ca.Cert | b64enc }}
{{- end }}

{{/*
Return the proper image name
*/}}
{{- define "sih-health-platform.image" -}}
{{- $registryName := .imageRoot.registry -}}
{{- $repositoryName := .imageRoot.repository -}}
{{- $tag := .imageRoot.tag | toString -}}
{{- if .global.imageRegistry }}
    {{- printf "%s/%s:%s" .global.imageRegistry $repositoryName $tag -}}
{{- else if $registryName }}
    {{- printf "%s/%s:%s" $registryName $repositoryName $tag -}}
{{- else -}}
    {{- printf "%s:%s" $repositoryName $tag -}}
{{- end -}}
{{- end -}}

{{/*
Return the proper Docker Image Registry Secret Names
*/}}
{{- define "sih-health-platform.imagePullSecrets" -}}
{{- include "common.images.pullSecrets" (dict "images" (list .Values.backend.image .Values.frontend.image) "global" .Values.global) -}}
{{- end -}}

{{/*
Create a default fully qualified mongodb name.
*/}}
{{- define "sih-health-platform.mongodb.fullname" -}}
{{- if .Values.mongodb.fullnameOverride -}}
{{- .Values.mongodb.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- $name := default "mongodb" .Values.mongodb.nameOverride -}}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{/*
Create a default fully qualified redis name.
*/}}
{{- define "sih-health-platform.redis.fullname" -}}
{{- if .Values.redis.fullnameOverride -}}
{{- .Values.redis.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- $name := default "redis" .Values.redis.nameOverride -}}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{/*
Return the MongoDB connection string
*/}}
{{- define "sih-health-platform.mongodb.connectionString" -}}
{{- if .Values.mongodb.external -}}
{{- if .Values.mongodb.externalConfig.ssl -}}
{{- printf "mongodb://%s:%s@%s:%d/%s?authSource=%s&ssl=true" .Values.mongodb.externalConfig.username .Values.mongodb.externalConfig.password .Values.mongodb.externalConfig.host (.Values.mongodb.externalConfig.port | int) .Values.mongodb.externalConfig.database .Values.mongodb.externalConfig.authDatabase -}}
{{- else -}}
{{- printf "mongodb://%s:%s@%s:%d/%s?authSource=%s" .Values.mongodb.externalConfig.username .Values.mongodb.externalConfig.password .Values.mongodb.externalConfig.host (.Values.mongodb.externalConfig.port | int) .Values.mongodb.externalConfig.database .Values.mongodb.externalConfig.authDatabase -}}
{{- end -}}
{{- else -}}
{{- if .Values.mongodb.architecture eq "replicaset" -}}
{{- printf "mongodb://%s:%s@%s-mongodb-0.%s-mongodb-headless.%s.svc.cluster.local:27017,%s-mongodb-1.%s-mongodb-headless.%s.svc.cluster.local:27017,%s-mongodb-2.%s-mongodb-headless.%s.svc.cluster.local:27017/%s?authSource=admin&replicaSet=rs0" .Values.mongodb.auth.username .Values.mongodb.auth.password (include "sih-health-platform.fullname" .) (include "sih-health-platform.fullname" .) .Release.Namespace (include "sih-health-platform.fullname" .) (include "sih-health-platform.fullname" .) .Release.Namespace (include "sih-health-platform.fullname" .) (include "sih-health-platform.fullname" .) .Release.Namespace .Values.mongodb.auth.database -}}
{{- else -}}
{{- printf "mongodb://%s:%s@%s-mongodb.%s.svc.cluster.local:27017/%s?authSource=admin" .Values.mongodb.auth.username .Values.mongodb.auth.password (include "sih-health-platform.fullname" .) .Release.Namespace .Values.mongodb.auth.database -}}
{{- end -}}
{{- end -}}
{{- end -}}

{{/*
Return the Redis connection string
*/}}
{{- define "sih-health-platform.redis.connectionString" -}}
{{- if .Values.redis.external -}}
{{- if .Values.redis.externalConfig.ssl -}}
{{- printf "rediss://:%s@%s:%d/%d" .Values.redis.externalConfig.password .Values.redis.externalConfig.host (.Values.redis.externalConfig.port | int) (.Values.redis.externalConfig.database | int) -}}
{{- else -}}
{{- printf "redis://:%s@%s:%d/%d" .Values.redis.externalConfig.password .Values.redis.externalConfig.host (.Values.redis.externalConfig.port | int) (.Values.redis.externalConfig.database | int) -}}
{{- end -}}
{{- else -}}
{{- if .Values.redis.sentinel.enabled -}}
{{- printf "redis://:%s@%s-redis-sentinel.%s.svc.cluster.local:26379/0" .Values.redis.auth.password (include "sih-health-platform.fullname" .) .Release.Namespace -}}
{{- else -}}
{{- printf "redis://:%s@%s-redis-master.%s.svc.cluster.local:6379/0" .Values.redis.auth.password (include "sih-health-platform.fullname" .) .Release.Namespace -}}
{{- end -}}
{{- end -}}
{{- end -}}

{{/*
Return the appropriate apiVersion for HorizontalPodAutoscaler
*/}}
{{- define "sih-health-platform.hpa.apiVersion" -}}
{{- if .Capabilities.APIVersions.Has "autoscaling/v2" -}}
autoscaling/v2
{{- else if .Capabilities.APIVersions.Has "autoscaling/v2beta2" -}}
autoscaling/v2beta2
{{- else -}}
autoscaling/v2beta1
{{- end -}}
{{- end -}}

{{/*
Return the appropriate apiVersion for PodDisruptionBudget
*/}}
{{- define "sih-health-platform.pdb.apiVersion" -}}
{{- if .Capabilities.APIVersions.Has "policy/v1" -}}
policy/v1
{{- else -}}
policy/v1beta1
{{- end -}}
{{- end -}}

{{/*
Return the appropriate apiVersion for Ingress
*/}}
{{- define "sih-health-platform.ingress.apiVersion" -}}
{{- if .Capabilities.APIVersions.Has "networking.k8s.io/v1" -}}
networking.k8s.io/v1
{{- else if .Capabilities.APIVersions.Has "networking.k8s.io/v1beta1" -}}
networking.k8s.io/v1beta1
{{- else -}}
extensions/v1beta1
{{- end -}}
{{- end -}}

{{/*
Return the appropriate apiVersion for NetworkPolicy
*/}}
{{- define "sih-health-platform.networkPolicy.apiVersion" -}}
{{- if .Capabilities.APIVersions.Has "networking.k8s.io/v1" -}}
networking.k8s.io/v1
{{- else -}}
networking.k8s.io/v1beta1
{{- end -}}
{{- end -}}

{{/*
Validate values
*/}}
{{- define "sih-health-platform.validateValues" -}}
{{- $messages := list -}}
{{- $messages := append $messages (include "sih-health-platform.validateValues.database" .) -}}
{{- $messages := append $messages (include "sih-health-platform.validateValues.redis" .) -}}
{{- $messages := append $messages (include "sih-health-platform.validateValues.ingress" .) -}}
{{- $messages := without $messages "" -}}
{{- $message := join "\n" $messages -}}
{{- if $message -}}
{{- printf "\nVALUES VALIDATION:\n%s" $message | fail -}}
{{- end -}}
{{- end -}}

{{/*
Validate database configuration
*/}}
{{- define "sih-health-platform.validateValues.database" -}}
{{- if and (not .Values.mongodb.enabled) (not .Values.mongodb.external) -}}
sih-health-platform: MongoDB
    You must enable either internal MongoDB (.Values.mongodb.enabled=true)
    or configure external MongoDB (.Values.mongodb.external=true)
{{- end -}}
{{- if and .Values.mongodb.external (not .Values.mongodb.externalConfig.host) -}}
sih-health-platform: MongoDB
    External MongoDB host is required when using external MongoDB
    (.Values.mongodb.externalConfig.host)
{{- end -}}
{{- end -}}

{{/*
Validate Redis configuration
*/}}
{{- define "sih-health-platform.validateValues.redis" -}}
{{- if and (not .Values.redis.enabled) (not .Values.redis.external) -}}
sih-health-platform: Redis
    You must enable either internal Redis (.Values.redis.enabled=true)
    or configure external Redis (.Values.redis.external=true)
{{- end -}}
{{- if and .Values.redis.external (not .Values.redis.externalConfig.host) -}}
sih-health-platform: Redis
    External Redis host is required when using external Redis
    (.Values.redis.externalConfig.host)
{{- end -}}
{{- end -}}

{{/*
Validate Ingress configuration
*/}}
{{- define "sih-health-platform.validateValues.ingress" -}}
{{- if and .Values.ingress.enabled (not .Values.ingress.hosts) -}}
sih-health-platform: Ingress
    At least one host is required when Ingress is enabled
    (.Values.ingress.hosts)
{{- end -}}
{{- end -}}

{{/*
Generate environment-specific suffix
*/}}
{{- define "sih-health-platform.environmentSuffix" -}}
{{- if ne .Values.global.environment "production" -}}
{{- printf "-%s" .Values.global.environment -}}
{{- end -}}
{{- end -}}

{{/*
Generate resource name with environment suffix
*/}}
{{- define "sih-health-platform.resourceName" -}}
{{- $name := .name -}}
{{- $context := .context -}}
{{- printf "%s%s" $name (include "sih-health-platform.environmentSuffix" $context) -}}
{{- end -}}

{{/*
Return the storage class name
*/}}
{{- define "sih-health-platform.storageClass" -}}
{{- if .Values.global.storageClass -}}
{{- .Values.global.storageClass -}}
{{- else if .Values.persistence.storageClass -}}
{{- .Values.persistence.storageClass -}}
{{- else -}}
{{- "default" -}}
{{- end -}}
{{- end -}}

{{/*
Generate backup storage configuration
*/}}
{{- define "sih-health-platform.backupStorage" -}}
{{- if eq .Values.backup.storage.type "s3" -}}
aws:
  bucket: {{ .Values.backup.storage.bucket }}
  region: {{ .Values.backup.storage.region }}
  accessKeyId: {{ .Values.backup.storage.accessKey }}
  secretAccessKey: {{ .Values.backup.storage.secretKey }}
{{- else if eq .Values.backup.storage.type "gcs" -}}
gcs:
  bucket: {{ .Values.backup.storage.bucket }}
  projectId: {{ .Values.backup.storage.projectId }}
  serviceAccountKey: {{ .Values.backup.storage.serviceAccountKey }}
{{- else if eq .Values.backup.storage.type "azure" -}}
azure:
  container: {{ .Values.backup.storage.container }}
  storageAccount: {{ .Values.backup.storage.storageAccount }}
  storageKey: {{ .Values.backup.storage.storageKey }}
{{- end -}}
{{- end -}}

{{/*
Generate monitoring configuration
*/}}
{{- define "sih-health-platform.monitoring.enabled" -}}
{{- or .Values.monitoring.enabled .Values.monitoring.prometheus.enabled .Values.monitoring.grafana.enabled -}}
{{- end -}}

{{/*
Generate security context for containers
*/}}
{{- define "sih-health-platform.securityContext" -}}
runAsNonRoot: true
runAsUser: {{ .uid | default 1000 }}
runAsGroup: {{ .gid | default 1000 }}
fsGroup: {{ .fsGroup | default 1000 }}
allowPrivilegeEscalation: false
readOnlyRootFilesystem: {{ .readOnlyRootFilesystem | default true }}
capabilities:
  drop:
    - ALL
{{- if .capabilities }}
  add:
    {{- range .capabilities }}
    - {{ . }}
    {{- end }}
{{- end }}
{{- end -}}

{{/*
Generate pod security context
*/}}
{{- define "sih-health-platform.podSecurityContext" -}}
runAsNonRoot: true
runAsUser: {{ .uid | default 1000 }}
runAsGroup: {{ .gid | default 1000 }}
fsGroup: {{ .fsGroup | default 1000 }}
seccompProfile:
  type: RuntimeDefault
{{- end -}}

{{/*
Generate common annotations
*/}}
{{- define "sih-health-platform.commonAnnotations" -}}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ include "sih-health-platform.chart" . }}
deployment.kubernetes.io/revision: {{ .Release.Revision | quote }}
{{- if .Values.global.commonAnnotations }}
{{- toYaml .Values.global.commonAnnotations }}
{{- end }}
{{- end -}}

{{/*
Generate pod annotations
*/}}
{{- define "sih-health-platform.podAnnotations" -}}
checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
checksum/secret: {{ include (print $.Template.BasePath "/secret.yaml") . | sha256sum }}
prometheus.io/scrape: "true"
prometheus.io/port: "9090"
prometheus.io/path: "/metrics"
{{- if .Values.global.podAnnotations }}
{{- toYaml .Values.global.podAnnotations }}
{{- end }}
{{- end -}}

{{/*
Generate resource limits and requests
*/}}
{{- define "sih-health-platform.resources" -}}
{{- if .resources }}
requests:
  {{- if .resources.requests }}
  {{- toYaml .resources.requests | nindent 2 }}
  {{- else }}
  memory: "256Mi"
  cpu: "100m"
  {{- end }}
limits:
  {{- if .resources.limits }}
  {{- toYaml .resources.limits | nindent 2 }}
  {{- else }}
  memory: "512Mi"
  cpu: "200m"
  {{- end }}
{{- else }}
requests:
  memory: "256Mi"
  cpu: "100m"
limits:
  memory: "512Mi"
  cpu: "200m"
{{- end }}
{{- end -}}

{{/*
Generate affinity rules
*/}}
{{- define "sih-health-platform.affinity" -}}
{{- if .affinity }}
{{- toYaml .affinity }}
{{- else }}
podAntiAffinity:
  preferredDuringSchedulingIgnoredDuringExecution:
    - weight: 100
      podAffinityTerm:
        labelSelector:
          matchExpressions:
            - key: app.kubernetes.io/component
              operator: In
              values:
                - {{ .component }}
        topologyKey: kubernetes.io/hostname
{{- end }}
{{- end -}}
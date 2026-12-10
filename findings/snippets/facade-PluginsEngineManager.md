# Facade — `PluginsEngineManager` (finding, hypothesis)

Finding: [facade.md](../facade.md), row `PluginsEngineManager` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/app/component.jsx:350`

Client: `App`, the only client, renders the engine once with the plugin config.

```jsx
        <PluginsEngineManager pluginConfig={pluginConfig} />
```

### 2. `bigbluebutton-html5/imports/ui/components/plugins-engine/manager.tsx:28-126`

Candidate facade: the component renders the meeting-wide sub-managers as children (delegation by composition, not method calls).

```tsx
const PluginsEngineManager = (props: PluginsEngineManagerProps) => {
  // ... (lines 29-114 omitted)
  return (
    <>
      <PluginsEngineComponent
      // ... (lines 118-121 omitted)
      <PluginDataCreationManager />
      <PluginDataConsumptionManager />
      <PluginServerCommandsHandler />
      <PluginUiCommandsHandler />
      <PluginDomElementManipulationManager />
```

### 3. `bigbluebutton-html5/imports/ui/components/plugins-engine/manager.tsx:135-161`

Candidate facade: for each plugin it builds the plugin API and renders the per-plugin sub-managers.

```tsx
          const pluginApi: PluginSdk.PluginApi = BbbPluginSdk.getPluginApi(uuid, pluginName, localesBaseUrl);
              // ... (lines 136-137 omitted)
              <PluginLoaderManager
              // ... (lines 139-148 omitted)
              <PluginLearningAnalyticsDashboardManager
              // ... (lines 150-154 omitted)
              <PluginDataChannelManager
              // ... (lines 156-160 omitted)
              <ExtensibleAreaStateManager
```

### 4. `bigbluebutton-html5/imports/ui/components/plugins-engine/data-creation/manager.tsx:20`

Subsystem: one meeting-wide sub-manager.

```tsx
const PluginDataCreationManager: React.FC = () => {
```

### 5. `bigbluebutton-html5/imports/ui/components/plugins-engine/loader/manager.tsx:6`

Subsystem: one per-plugin sub-manager.

```tsx
const PluginLoaderManager = (props: PluginLoaderManagerProps) => {
```

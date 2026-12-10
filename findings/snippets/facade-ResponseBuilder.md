# Facade — `ResponseBuilder` (finding)

Finding: [facade.md](../facade.md), row `ResponseBuilder` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:110`

Client: `ApiController` renders an API response with one facade call (one of 44).

```groovy
          render(text: responseBuilder.buildMeetingVersion(
```

### 2. `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/RecordingController.groovy:575`

Client: `RecordingController` renders an error response the same way (one of 2).

```groovy
          render(text: responseBuilder.buildError(key, msg, RESP_CODE_FAILED), contentType: "text/xml")
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/ResponseBuilder.java:26-47`

Facade: it owns the FreeMarker `Configuration` and sets it up internally (`TemplateExceptionHandler`).

```java
public class ResponseBuilder {
    // ... (lines 27-28 omitted)
    Configuration cfg = new Configuration(Configuration.VERSION_2_3_23);
    // ... (lines 30-44 omitted)
    private void setUpConfiguration() {
        cfg.setDefaultEncoding(StandardCharsets.UTF_8.name());
        cfg.setTemplateExceptionHandler(TemplateExceptionHandler.RETHROW_HANDLER);
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/ResponseBuilder.java:248-256`

Facade method: each `build*` assembles a data map and hands it to the template helpers.

```java
    public String buildSendChatMessageResponse(String message, String returnCode) {
        // ... (lines 249-255 omitted)
        processData(getTemplate("send-chat-message.ftlx"), data, xmlText);
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/ResponseBuilder.java:238-245`

Facade helper: `getTemplate` loads the FreeMarker `Template` from the hidden configuration.

```java
    private Template getTemplate(String templateName) {
            // ... (lines 239-240 omitted)
            ftl = cfg.getTemplate(templateName);
        // ... (lines 242-244 omitted)
        return ftl;
```

### 6. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/ResponseBuilder.java:261-264`

Facade helper: `processData` runs `Template.process` and absorbs `TemplateException`.

```java
    private void processData(Template template, Map data, StringWriter out) {
        try {
            template.process(data, out);
        } catch (TemplateException e) {
```

# Strategy — `RedirectValidator` (finding, probable)

Finding: [strategy.md](../strategy.md), row `RedirectValidator` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-web/grails-app/conf/spring/resources.xml:141`

Point of choice: a Spring bean definition creates each concrete validator (1 of 5 shown).

```xml
    <bean id="presRedirectValidator" class="org.bigbluebutton.api.service.impl.PresRedirectValidator">
```

### 2. `bbb-common-web/src/main/java/org/bigbluebutton/presentation/PresentationUrlDownloadService.java:32`, `:171-172`

Client (1 of 4 shown; also `MeetingService`, `PluginUtils`, `ParamsProcessorUtil`): holds the validator in a field typed by the concrete class and passes it per call. `CallbackUrlService` instead calls `validateUrl` on its concrete-typed field directly (why probable).

```java
    private PresRedirectValidator presRedirectValidator;
    // ... (lines 33-170 omitted)
        ValidatedUrl validatedUrl = redirectFollower.followRedirectSecure(
                meetingId, urlString, 0, urlString, presRedirectValidator, presDownloadReadTimeoutInMs
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/RedirectFollowerService.java:23-26`, `:36`

Context: `followRedirectSecure` receives the strategy as a parameter (no field) and delegates through the interface.

```java
    public ValidatedUrl followRedirectSecure(
            String meetingId, String redirectUrl,
            int redirectCount, String origUrl,
            RedirectValidator redirectValidator,
        // ... (lines 27-35 omitted)
        ValidatedUrl validatedUrl = redirectValidator.validateUrl(redirectUrl);
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/RedirectValidator.java:3-4`, `:14`

Strategy: the interface of the family.

```java
public interface RedirectValidator {
    boolean isRedirectValid(String redirectURL);
    // ... (lines 5-13 omitted)
    default ValidatedUrl validateUrl(String redirectURL) {
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/BaseUrlRedirectValidator.java:21`, `:32-34`

Abstract base: implements both operations once and exposes the hook `isUrlBypassed` (Template Method inside the family).

```java
public abstract class BaseUrlRedirectValidator implements RedirectValidator {
    // ... (lines 22-31 omitted)
    protected boolean isUrlBypassed(String redirectUrl) {
        return false;
    }
```

### 6. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/PresRedirectValidator.java:9`, `:13-14`, `CallbackRedirectValidatorService.java:10`

Concrete strategies (2 of 5 shown): `PresRedirectValidator` overrides the hook, as does `PluginRedirectValidatorService`; `CallbackRedirectValidatorService` adds no behaviour (differs only by injected configuration), nor do `ClientSettingsOverrideUrlValidator` and `SharedNotesRedirectValidatorService`.

```java
public class PresRedirectValidator extends BaseUrlRedirectValidator {
    // ... (lines 10-12 omitted)
    @Override
    protected boolean isUrlBypassed(String redirectUrl) {
public class CallbackRedirectValidatorService extends BaseUrlRedirectValidator {
```

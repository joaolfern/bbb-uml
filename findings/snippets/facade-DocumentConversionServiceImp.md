# Facade — `DocumentConversionServiceImp` (finding)

Finding: [facade.md](../facade.md), row `DocumentConversionServiceImp` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-web/grails-app/services/org/bigbluebutton/web/services/PresentationService.groovy:175`

Client: the Grails `PresentationService` hands an uploaded file to the facade in one call.

```groovy
					documentConversionService.processDocument(uploadedPres, Boolean.parseBoolean(scanUploadedPresentationFiles))
```

### 2. `bbb-common-web/src/main/java/org/bigbluebutton/presentation/PresentationUrlDownloadService.java:50`

Client: the URL download service makes the same single call.

```java
                        documentConversionService.processDocument(uploadedPres, scanUploadedPresentationFiles);
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/presentation/DocumentConversionServiceImp.java:38-49`

Facade: it holds the conversion subsystem objects as fields (Spring-injected).

```java
public class DocumentConversionServiceImp implements DocumentConversionService {
  // ... (lines 39-44 omitted)
  private OfficeToPdfConversionService officeToPdfConversionService;
  private SlidesGenerationProgressNotifier notifier;
  // ... (lines 47-48 omitted)
  private PresentationFileProcessor presentationFileProcessor;
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/presentation/DocumentConversionServiceImp.java:51-82`

Facade method: `processDocument` scans with ClamAV, reports through the notifier, then starts conversion.

```java
  public void processDocument(UploadedPresentation pres, boolean scanUploadedPresentationFiles) {
        // ... (lines 52-61 omitted)
        ClamavClient client = new ClamavClient(CLAMAV_HOST, CLAMAV_PORT);
        ScanResult result = client.scan(Path.of(pres.getUploadedFile().getAbsolutePath()));
          // ... (lines 64-67 omitted)
          notifier.sendUploadFileVirus(pres);
    // ... (lines 69-81 omitted)
    processDocumentStart(pres);
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/presentation/DocumentConversionServiceImp.java:85-107`

Facade method: `processDocumentStart` sequences filter, Office-to-PDF conversion, success filter and slide processing.

```java
  public void processDocumentStart(UploadedPresentation pres) {
    // ... (line 86 omitted)
    SupportedDocumentFilter sdf = new SupportedDocumentFilter(gw);
    if (sdf.isSupported(pres)) {
        // ... (lines 89-91 omitted)
        pres = officeToPdfConversionService.convertOfficeToPdf(pres);
        OfficeToPdfConversionSuccessFilter ocsf = new OfficeToPdfConversionSuccessFilter(gw);
        if (ocsf.didConversionSucceed(pres)) {
        // ... (lines 95-106 omitted)
        presentationFileProcessor.process(pres);
```

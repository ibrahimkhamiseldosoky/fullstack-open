# Part 0 — Fundamentals of Web apps

Exercises 0.1–0.3 are reading exercises (HTML, CSS, HTML forms) and are not submitted.

## 0.4: New note diagram

The user writes a note into the text field and clicks the *Save* button on
<https://studies.cs.helsinki.fi/exampleapp/notes>. The form is a traditional
HTML form, so the browser does a full page reload: the POST redirects the browser
to the notes page, which loads the page (and the notes) again.

```mermaid
sequenceDiagram
    participant browser
    participant server

    Note right of browser: The user writes a note in the text field and clicks Save

    browser->>server: POST https://studies.cs.helsinki.fi/exampleapp/new_note
    activate server
    Note right of server: The server saves the new note and redirects to /exampleapp/notes
    server-->>browser: HTTP 302 redirect to /exampleapp/notes
    deactivate server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/notes
    activate server
    server-->>browser: HTML document
    deactivate server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/main.css
    activate server
    server-->>browser: the css file
    deactivate server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/main.js
    activate server
    server-->>browser: the JavaScript file
    deactivate server

    Note right of browser: The browser starts executing the JavaScript code that fetches the JSON from the server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/data.json
    activate server
    server-->>browser: [{ "content": "HTML is easy", "date": "2023-1-1" }, ... ]
    deactivate server

    Note right of browser: The browser executes the callback function that renders the notes
```

## 0.5: Single page app diagram

Opening the single-page version of the app. Only the HTML, CSS and JavaScript are
fetched; the notes are fetched as JSON and rendered by the JavaScript code.

```mermaid
sequenceDiagram
    participant browser
    participant server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/spa
    activate server
    server-->>browser: HTML document
    deactivate server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/main.css
    activate server
    server-->>browser: the css file
    deactivate server

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/spa.js
    activate server
    server-->>browser: the JavaScript file
    deactivate server

    Note right of browser: spa.js fetches the notes as JSON

    browser->>server: GET https://studies.cs.helsinki.fi/exampleapp/data.json
    activate server
    server-->>browser: [{ "content": "HTML is easy", "date": "2023-1-1" }, ... ]
    deactivate server

    Note right of browser: The browser executes the callback that renders the notes with the DOM API
```

## 0.6: New note in Single page app diagram

The form of the SPA has no `action`/`method` attributes; the JavaScript sends the
new note as JSON with `XMLHttpRequest` and adds it to the page without reloading it.
The browser sends only one request to the server.

```mermaid
sequenceDiagram
    participant browser
    participant server

    Note right of browser: The user writes a note and clicks Save

    Note right of browser: The JavaScript creates a new note object { content, date },<br/>adds it to the local notes array, re-renders the list and sends it to the server

    browser->>server: POST https://studies.cs.helsinki.fi/exampleapp/new_note_spa
    activate server
    Note right of server: The server stores the note
    server-->>browser: HTTP 201 Created, {"message":"note created"}
    deactivate server

    Note right of browser: The notes are rendered again from the local array,<br/>no page reload happens
```

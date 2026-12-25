# Ravi Teja — portfolio with visual content editor

This version replaces the previous portfolio redesign. It keeps the same GitHub Pages address and HTML/CSS/JavaScript workflow, with a single browser-editable content source.

## First-time setup
1. Extract this ZIP.
2. Double-click index.html to open the redesigned website in your browser. JavaScript must be enabled.
3. Double-click editor.html to open the content manager (no sign-in needed).
4. To deploy the redesign, copy the extracted website files into the root of a backup/redesign branch of https://github.com/Raviteja-IISc/Raviteja-IISc.github.io. Merge, rather than overwrite, your existing images folder and preserve unrelated files. Include the content.js, content-model.js, render.js, script.js, style.css, and HTML pages (including articles.html). You may keep editor.html, editor.js and editor.css locally and omit them from the public site; they are not required to display the website. If you publish the editor, anyone can open it but it cannot change your repository. For GitHub Pages, retain .nojekyll and merge .gitignore patterns.
5. Review on desktop and phone, then merge into the branch configured for Pages. No changes were pushed by ChatGPT.

## Update your website afterwards (no editing HTML)
1. Open editor.html in your extracted website folder.
2. Choose the relevant section on the left: Courses, Books, Engineering projects, Articles, Yoga resources, Profile, Social links, Experience, Education, Technical skills, Publications, Certifications and more.
3. Edit the fields. Use Add, Duplicate, Move up or down, and Remove to manage lists. Set a course or book to Published when you have a genuine release; planned items do not display enrollment or purchase links.
4. Select **Download content.js**. Your browser downloads the new centralized content file. If desired, replace content.js in your local folder and refresh index.html to see the result. If your browser adds a suffix such as content (1).js, rename the downloaded file to exactly content.js before replacing it.
5. Open your GitHub repository, choose Add file → Upload files (or use your local Git workflow), upload the new content.js to the **root**, replacing the old version, review and commit. GitHub Pages publishes the new content after its normal build/deployment.
6. For future edits: keep the latest downloaded content.js next to editor.html. If your local editor has an older version, download the current content.js from GitHub and use **Import existing content.js** before making changes.

The browser draft buttons store/restore local content when browser storage is supported. Local storage can be disabled for file URLs. Exporting the content file is the reliable way to preserve changes. Neither saving a draft nor downloading a file publishes anything automatically.

### Where to put images
Upload your picture or actual book/course cover into the repository's images folder (merge with existing images). Enter the exact relative path, e.g. images/patanjali-cover.jpg, or a valid HTTPS image URL in the editor. Copy that same image into the local folder to preview it offline. The editor does not upload images to GitHub automatically.

### Sections controlled by the editor
- Profile name, tagline, photo, biography, current role, homepage headline, contact copy and résumé headline
- Homepage highlights and focus cards
- Social and contact links, including a blank Instagram field ready for your actual URL and additional links
- Page headings and introductions
- Courses, statuses, instructors, duration/details, artwork and enrollment links
- Books, statuses, credits, covers, description and listing links
- Engineering projects, filter names, images and code/demo links
- Articles/blogs and yoga resources
- Work experience, education, skills, publications and certifications

New course details appear on the Courses page; the first published course with a valid URL is featured on the homepage, and published courses categorized as Yoga also appear on the Yoga page. Books with status In progress can be featured on the homepage. Use Move up or Move down to choose the first entry. Add projects with comma-separated filter categories so the engineering page automatically exposes those filters. Work history is shared between the homepage and résumé. Some fixed layout elements and labels remain in the page templates. Changing the layout or adding new page types would still require development.

## File roles
- index.html, AIProjects.html, writing.html, Yoga.html, courses.html, articles.html, resume.html — public portfolio pages
- content.js — **the one file to replace for routine text/list/link updates**
- content-model.js — field definitions, link safety, data import/export and validation
- render.js — populates all public pages from content.js
- style.css and script.js — design and interaction
- editor.html, editor.css, editor.js — the visual local editing tool

## Safety and data
This is an offline-capable static content editor, not a password-protected hosted CMS. It has no access to GitHub, credentials, backend or database. Public site content files are public source even if a status is set to Hidden. Never include private financial/health information, API keys or confidential employer material.

The existing Udemy listing, Yoga for Arm Strength and Mobility, credits Ravi Teja and Sapna Pandey. Course details (12 lectures, 1h 34m, English) are from the provided listing at the time of editing and can be updated using the editor. Existing book listing links and social references are retained from the prior portfolio package; they should be reviewed before publishing. Course concepts are not currently offered. Commercialization remains subject to any applicable employment or work authorization requirements.

The public pages require JavaScript to display the latest data; their static HTML contains no full duplicate catalog. A true login-based CMS with direct publishing could be added separately but requires authorized repository integration. This package intentionally avoids putting a GitHub token in the browser.

## Checks
JavaScript syntax checks, static resource/path checks, data validation, safe URL handling, content import/export round-trip, simulated DOM render tests for seven portfolio pages, and editor navigation/add/edit/browser draft tests passed. Live rendered desktop/mobile testing and actual browser downloads could not be verified in this execution environment. Test those interactions in your browser before deploying.

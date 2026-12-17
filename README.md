# GearTrack — Department Equipment Loan Manager

## Project Information

**Module:** Advanced Web — Assignment 1  
**Developer:** Hazem Hareth  
**Programme:** BSc (Hons) Software Development — Level 6  
**Institution:** UCEN Manchester  
**Academic Year:** 2026/2027

---

## Project Overview

GearTrack is a web-based equipment loan management application designed to help college department staff manage shared equipment, including cameras, laptops and accessories.

The project extends an inherited starter-code repository while maintaining its established architecture and coding standards. The completed application supports equipment checkout, category filtering, secure DOM rendering, equipment returns, overdue loan detection and department usage statistics.

---

## Completed Features

| Ticket | Feature | Type | Status |
| --- | --- | --- | --- |
| GT-101 | Checkout Form Modal | Mandatory | Completed |
| GT-102 | Equipment Category Filtering | Mandatory | Completed |
| GT-103 | DOM-based XSS Mitigation | Mandatory | Completed |
| GT-104 | Return Gear / Check-In Flow | Mandatory | Completed |
| GT-105 | Overdue Loan Awareness | Stretch | Completed |
| GT-107 | Department Usage Stats Dashboard | Stretch | Completed |

All four mandatory tickets and two selected stretch tickets have been implemented and functionally tested.

---

## Application Preview

![GearTrack Dashboard](starter_code/docs/evidence/GT-107-checkout-statistics-test.png)

---

## Technologies Used

- HTML5
- CSS3
- JavaScript ES6+
- localStorage
- Git and GitHub
- Visual Studio Code
- Chrome Developer Tools
- Live Server

No external JavaScript frameworks or libraries are required.

---

## Repository Structure

```text
GearTrack-Advanced-Web/
├── README.md
└── starter_code/
    ├── index.html
    ├── README.md
    ├── backlog.md
    ├── css/
    │   ├── main.css
    │   └── components.css
    ├── js/
    │   ├── app.js
    │   └── dataService.js
    └── docs/
        ├── adr/
        │   ├── ADR-001.md
        │   ├── ADR-002.md
        │   ├── ADR-003.md
        │   ├── ADR-004.md
        │   ├── ADR-005.md
        │   └── ADR-006.md
        └── evidence/
```

---

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/Hazemqup/GearTrack-Advanced-Web.git
```

2. Open the repository in Visual Studio Code.
3. Install the Live Server extension if required.
4. Navigate to `starter_code/index.html`.
5. Right-click and select **Open with Live Server**.

The application uses native JavaScript ES modules and therefore requires a local HTTP server rather than opening the HTML file directly.

Sample equipment and loan records are automatically generated in localStorage on initial launch when the relevant storage keys are absent.

---

## Application Architecture

The application maintains the separation of responsibilities established within the original starter code.

| File | Responsibility |
| --- | --- |
| `index.html` | Application structure and interface |
| `main.css` | Global styles and dashboard layout |
| `components.css` | Component styling and responsive behaviour |
| `app.js` | Event handling and DOM rendering |
| `dataService.js` | Data retrieval, persistence and business logic |

All application data access is performed through `dataService.js`. The interface controller does not access localStorage directly.

---

## Architectural Decision Records

All Architectural Decision Records (ADRs) are included within the repository under `starter_code/docs/adr/`.

These documents contain architectural reasoning, alternatives considered, implementation details, testing evidence and critical evaluation.

| ADR | Decision | Status |
| --- | --- | --- |
| [ADR-001](starter_code/docs/adr/ADR-001.md) | Secure DOM Rendering | Accepted |
| [ADR-002](starter_code/docs/adr/ADR-002.md) | Checkout Form Modal Implementation | Accepted |
| [ADR-003](starter_code/docs/adr/ADR-003.md) | Dynamic Category Filtering | Accepted |
| [ADR-004](starter_code/docs/adr/ADR-004.md) | Equipment Return and Loan Lifecycle Management | Accepted |
| [ADR-005](starter_code/docs/adr/ADR-005.md) | Dynamic Overdue Loan Detection and Notification | Accepted |
| [ADR-006](starter_code/docs/adr/ADR-006.md) | Dynamic Department Usage Statistics | Accepted |

---

## Testing and Evidence

Functional testing was conducted throughout development, covering checkout validation, category filtering, XSS mitigation, equipment returns, overdue detection, statistics calculations, data persistence and responsive layouts.

Detailed testing results and individual screenshot links are included within the relevant ADRs.

[View Testing Evidence](starter_code/docs/evidence/)

---

## Security, Accessibility and Sustainability

Secure DOM rendering methods, including `textContent` and `createElement()`, are used to mitigate DOM-based XSS risks.

The interface incorporates labelled form fields, keyboard focus indicators, responsive layouts and textual overdue indicators.

The application avoids unnecessary external dependencies, continuous background monitoring and redundant storage of calculated statistics.

Further evaluation of these considerations is included within the relevant ADRs.

---

## Known Limitations

- Data is stored locally within an individual browser.
- Authentication and shared backend storage are not implemented.
- Simultaneous multi-user access is not fully supported.
- Overdue calculations depend on the device's local calendar date and are updated during rendering.
- Full accessibility, cross-browser and large-scale performance testing remain outstanding.
- Energy consumption has not been quantitatively measured.

---

## Original Starter Documentation

The original starter documentation has been retained to preserve the inherited requirements and architectural conventions.

- [Original Starter Code README](starter_code/README.md)
- [Original Feature Backlog](starter_code/backlog.md)

---

## Project Status

All four mandatory features and both selected stretch features have been implemented, documented and functionally tested within the project scope.

Developed for educational purposes as part of the Advanced Web module at UCEN Manchester.

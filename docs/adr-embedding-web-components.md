# Architecture Decision Record
- Topic: Generating Challenge UI (followup on [ADR: Parsing Markdown](./adr-parsing-markdown.md))
- Description: Should we use web components to better structure the parsing of Learn-style markdown extensions?
- Date: 2026-12-16
- Status: Proposed

## Background
Challenges have a complicated custom markdown structure, which is explored in these docs:
* [custom-markdown/challenges](./custom-markdown/challenges.md)
* [custom-markdown/challenge-type-parameters](./custom-markdown/challenge-type-parameters.md)

This has led to some relatively complicated `mdast` plugin code to manipulate the markdown AST into appropriate HTML elements. For example, here is a snippet that generates HTML checkboxes for multiple-choice answers:

```typescript
  const res = makeMdToHastNode('div', { className: ['question-options-item', `${challengeType}-item`] }, [
    makeMdToHastNode('input', { type: 'checkbox', id: id, name: id }),
    makeMdToHastNode('label', { htmlFor: id }, [
      unList(option)
    ])
  ]);
```

Previously, the idea of transforming the custom markdown of challenges into React directly was explored (in [ADR: Parsing Markdown](./adr-parsing-markdown.md)). It was rejected because the mechanism to do this easily—MDX—isn't obviously safe to run in the browser. Unfortunately, the current method of, essentially, defining HTML directly in JavaScript but *not* with React code like is done everywhere else, isolates the app's heavy lifting directly in a place that is fundamentally difficult to test and reason about for contributors.

It would be ideal if all of the custom HTML-generating code in this application used React, which is what has been chosen for HTML generation.

## Proposal
The markdown parser supports forwarding embedded HTML elements out of the box. It turns out, this includes [web components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components)!

**Proposal**: pre-parse the markdown text to transform the custom markdown tags into web components, and then implement those web components with React controls.

```mermaid
flowchart TB
    subgraph PRE[Raw Markdown]
        direction LR
        A[Load Markdown File] --> PreParse
        PreParse[Parse Custom MD to Web Comonents]
    end
    subgraph MD[Markdown AST]
        direction LR
        E[remark generates AST from raw markdown] -->|Markdown AST| B
        B@{ shape: procs, label: "Remark plugins transform AST"}
    end
    subgraph HTML[HTML AST]
        direction LR
        C[rehype transforms markdown AST to HTML AST] -->|HTML AST| D@{ shape: procs, label: "Rehype plugins transform AST"}
        
    end
    subgraph React
        direction LR
        HTR[rehype-react parses HTML for react-remark] --> CUST
        CUST[react-remark component override] -->|React DOM| DOM[React renders DOM]
    end
    PRE -->|Raw Markdown Text| MD
    MD -->|Markdown AST| HTML
    HTML -->|HTML AST| React
    style PreParse fill:#dfd
```

For example, here is a challenge snippet:
```md
<!-- Question 1 -->
<!-- prettier-ignore-start -->
### !challenge
* type: ordering
* id: EQ4kZ3
* title: Math Primer
##### !question

Order the definitions below so that they match this order of vocabulary words, from top-to-bottom:

1. Decimal Number System
1. _`n`_
1. Coordinate Planes
1. Floor
1. Ceiling

##### !end-question
##### !answer

1. A counting system based around ten and the digits 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
1. A common generic variable name for a number
1. A 2D space where points can be placed using x and y coordinates
1. The biggest integer that's less than or equal to _`n`_
1. The smallest integer that's greater than or equal to _`n`_

##### !end-answer
### !end-challenge
<!-- prettier-ignore-end -->
```

We could pre-parse this markdown with a relatively trivial parser implementation that emits custom components like this:

```md
<!-- Question 1 -->
<!-- prettier-ignore-start -->
<lv-challenge type="ordering" id="EQ4kZ3" title="Math Primer">
<lv-question>

Order the definitions below so that they match this order of vocabulary words, from top-to-bottom:

1. Decimal Number System
1. _`n`_
1. Coordinate Planes
1. Floor
1. Ceiling

</lv-question>
<lv-answer>

1. A counting system based around ten and the digits 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
1. A common generic variable name for a number
1. A 2D space where points can be placed using x and y coordinates
1. The biggest integer that's less than or equal to _`n`_
1. The smallest integer that's greater than or equal to _`n`_

</lv-answer>
</lv-challenge>
<!-- prettier-ignore-end -->
```

Leaving us to define Web Components for `lv-challenge`, `lv-question`, and `lv-answer`. Left at that, we would have the same problem: now we have to define custom web component in JavaScript. This is not the same as implementing them as React components, and if we chose to emit React components instead we would run into the same issue of needing to run MDX parsing in order to handle the React defined in the markdown. However, there's a straightforward way of hosting React in a web component (see: the example in legacy docs for [Using React in your Web Components](https://legacy.reactjs.org/docs/web-components.html#using-react-in-your-web-components)).

### Parsing Custom Tags Details
The lightweight parsing into custom components would only require some simple rules:
* Iterate over each line in the markdown file
* Start collecting lines after a line containing `/#+ \!challenge/`, stop when reaching `/#+ \!end-challenge/`
* Lines that are a markdown list immediately following the `!challenge` tag should be collected into attributes.
  * Match `/[*-].?(\w+): (.*)` and place each in an attribute like `<lv-challenge $1=$2 ...>`
  * Remove each matched line
* Once you reach another tag like `/#+ \!(!?end-)\w+/`, being simply replacing tags
  * `/#+ \!(!?end-)(\w+)/` becomes `<lv-$1>`
  * `/#+ \!end-(\w+)/` becomes `</lv-$1>`

### Implementing Web Components
After the parsing generates web components above, we simply implement custom web components and they are naturally rendered by the browser.

## Alternatives
1. Continue to create hast (HTML ASTs) in remark plugins (i.e. do nothing different).
1. Build challenge components as Web Components, without hosting React in them.
1. Embed a lighter-weight framework in the web components like [SolidJS](https://www.solidjs.com/) that still supports JSX for familiarity in how components are defined.

## Decision
TBD

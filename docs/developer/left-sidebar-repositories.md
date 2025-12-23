# Left Sidebar - Repository Management

## Overview
The left sidebar displays repositories for Agent666 mode with collapsible cards, allowing users to browse and switch between repositories efficiently.

## Features

### Collapsible Repository Cards
- **Always Expanded**: Selected repository remains open
- **Auto-Close**: Opening a second non-selected repo closes the first
- **Limit**: Maximum 2 repositories expanded (selected + 1 other)
- **State**: Internal collapsible state tracks which repos are expanded

### Repository Selection
- **Button**: FolderOpen icon in header (always visible)
- **Action**: Clicking selects repo and closes other expanded ones
- **Feedback**: Selected repo gets primary border and accent background

### Display Management
- **Max Shown**: 7 repositories visible (search to find more)
- **Indicator**: "+X more repositories" shows when count exceeds limit
- **Search**: Filter repositories by name to find specific ones

## Component Structure

```
RepositoryList (manages openRepoIds state)
└── RepositoryItem[] (collapsible cards)
    ├── Header (name, status, icons, select button)
    └── Content (mode, GitHub status, queue, current task)
```

## State Management

- `openRepoIds`: Set<string> tracking expanded non-selected repos
- `selectedRepoId`: Zustand store tracks active repository
- `shouldBeOpen`: Computed as `isSelected || isOpen`

## Key Logic

When opening a repository:
1. If it's the selected repo, prevent toggle (always open)
2. If another repo is open, close it first
3. Open the new repo
4. Handler in RepositoryList auto-closes the previous one

## Usage

```tsx
<RepositoryList 
  onRepositorySelect={(repo) => console.log('Selected:', repo)}
/>
```

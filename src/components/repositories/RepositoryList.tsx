/**
 * RepositoryList component
 *
 * Displays a list of Agent666 repositories with search, filter, and sorting functionality.
 * Integrates with repository store and supports keyboard navigation.
 */

import { useState, useCallback, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RepositoryItem } from './RepositoryItem'
import { useRepositoryStore } from '@/store/repository-store'
import type { Repository, RepositoryStatus } from '@/types/repository'
import { Plus, Search, FolderGit2, ArrowUpDown } from 'lucide-react'

interface RepositoryListProps {
  children?: React.ReactNode
  className?: string
  onRepositorySelect?: (repository: Repository) => void
  showNewButton?: boolean
  showSearch?: boolean
  showFilters?: boolean
}

/**
 * RepositoryList component
 */
export function RepositoryList({
  children,
  className,
  onRepositorySelect,
  showNewButton = true,
  showSearch = true,
  showFilters = true,
}: RepositoryListProps) {
  const { t } = useTranslation()

  // Store state with proper selectors (no destructuring)
  const allRepositories = useRepositoryStore(state => state.repositories)
  const filter = useRepositoryStore(state => state.filter)
  const sortBy = useRepositoryStore(state => state.sortBy)
  const selectedRepoId = useRepositoryStore(state => state.selectedRepoId)
  const selectRepository = useRepositoryStore(state => state.selectRepository)
  const setFilter = useRepositoryStore(state => state.setFilter)
  const setSortBy = useRepositoryStore(state => state.setSortBy)
  const setSearchText = useRepositoryStore(state => state.setSearchText)
  const getFilteredRepositories = useRepositoryStore(
    state => state.getFilteredRepositories
  )



  // Local search state for controlled input
  const [searchQuery, setSearchQuery] = useState('')

  // Track open collapsibles (excluding the selected one which is always open)
  const [openRepoIds, setOpenRepoIds] = useState<Set<string>>(new Set())

  // Update store search text with debounce
  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      setSearchText(searchQuery)
    }, 300) // 300ms debounce

    return () => clearTimeout(debounceTimeout)
  }, [searchQuery, setSearchText])

  // Maximum repositories to display (for compact sidebar)
  const MAX_REPOSITORIES = 7

  // Get filtered and sorted repositories
  const repositories = useMemo(
    () => getFilteredRepositories(),
    [allRepositories, getFilteredRepositories, filter, sortBy]
  )

  // Limit repositories displayed
  const displayedRepositories = repositories.slice(0, MAX_REPOSITORIES)
  const hasMore = repositories.length > MAX_REPOSITORIES

  // Handle repository selection
  const handleRepositoryClick = useCallback(
    (repository: Repository) => {
      selectRepository(repository.id)
      // Close any other open collapsibles when selecting a new repo
      setOpenRepoIds(new Set())
      onRepositorySelect?.(repository)
    },
    [selectRepository, onRepositorySelect]
  )

  // Handle new repository button
  const handleNewRepository = useCallback(() => {
    // TODO: Implement new repository creation/addition
    console.log('New repository clicked')
  }, [])

  // Handle filter change
  const handleFilterChange = useCallback(
    (value: string) => {
      setFilter(value as 'all' | RepositoryStatus)
    },
    [setFilter]
  )

  // Handle sort toggle
  const handleSortToggle = useCallback(() => {
    const { sortBy: currentSort, setSortBy: setSortByAction } =
      useRepositoryStore.getState()
    setSortByAction(
      currentSort === 'activity' ? 'alphabetical' : 'activity'
    )
  }, [])

  // Handle collapsible open/close with max 2 open limit
  const handleCollapseChange = useCallback(
    (repoId: string, open: boolean) => {
      setOpenRepoIds(prevOpen => {
        const newOpen = new Set(prevOpen)
        if (open) {
          // If trying to open and already have 1 open, close the old one and open the new
          if (newOpen.size >= 1) {
            // Remove all other open repos (there should only be 1 max)
            newOpen.clear()
          }
          newOpen.add(repoId)
        } else {
          newOpen.delete(repoId)
        }
        return newOpen
      })
    },
    []
  )

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!repositories.length) return

      const currentIndex = selectedRepoId
        ? repositories.findIndex(r => r.id === selectedRepoId)
        : -1

      let nextIndex = currentIndex

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        nextIndex = Math.min(currentIndex + 1, repositories.length - 1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        nextIndex = Math.max(currentIndex - 1, 0)
      } else if (e.key === 'Home') {
        e.preventDefault()
        nextIndex = 0
      } else if (e.key === 'End') {
        e.preventDefault()
        nextIndex = repositories.length - 1
      }

      if (nextIndex !== currentIndex && nextIndex >= 0) {
        const nextRepo = repositories[nextIndex]
        handleRepositoryClick(nextRepo)
      }
    },
    [repositories, selectedRepoId, handleRepositoryClick]
  )

  // Custom children render
  if (children) {
    return (
      <div
        data-testid="repository-list"
        className={cn('flex h-full flex-col', className)}
      >
        {children}
      </div>
    )
  }

  return (
    <nav
      data-testid="repository-list"
      aria-label="Repository list"
      className={cn('flex h-full flex-col overflow-hidden', className)}
      onKeyDown={handleKeyDown}
    >
      {/* Header - Sticky */}
      <div
        className="sticky top-0 z-10 border-b bg-background p-4 space-y-3"
        data-testid="repository-list-header"
      >
        {/* Title and New Button */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <FolderGit2 className="h-4 w-4" />
            Repositories
          </h2>
          {showNewButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleNewRepository}
              data-testid="new-repository-button"
              aria-label="Add new repository"
              className="h-7 w-7 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Search */}
        {showSearch && (
          <div className="relative" data-testid="repository-search">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search repositories..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs"
              aria-label="Search repositories"
            />
          </div>
        )}

        {/* Filters and Sort */}
        {showFilters && (
          <div className="flex items-center gap-2">
            {/* Status filter */}
            <Select value={filter} onValueChange={handleFilterChange}>
              <SelectTrigger
                className="h-8 text-xs flex-1"
                data-testid="status-filter"
                aria-label="Filter by status"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="working">Working</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="idle">Idle</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSortToggle}
              data-testid="sort-toggle"
              aria-label={`Sort by ${sortBy === 'activity' ? 'name' : 'activity'}`}
              className="h-8 px-2"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* Repository count */}
        <div className="text-xs text-muted-foreground" data-testid="repository-count">
          {repositories.length} {repositories.length === 1 ? 'repository' : 'repositories'}
        </div>
      </div>

      {/* Repository list */}
      <ScrollArea className="flex-1" data-testid="repository-scroll-area">
        {repositories.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center p-8 text-center"
            data-testid="empty-state"
            role="status"
            aria-live="polite"
          >
            <FolderGit2 className="mb-3 h-12 w-12 text-muted-foreground/30" />
            <h3 className="mb-1 text-sm font-medium">No repositories</h3>
            <p className="text-xs text-muted-foreground">
              {searchQuery || filter !== 'all'
                ? 'No repositories match your filters'
                : 'Add a repository to get started'}
            </p>
            {showNewButton && !searchQuery && filter === 'all' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleNewRepository}
                className="mt-4"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add repository
              </Button>
            )}
          </div>
        ) : (
          <ul
            className="space-y-2 p-4"
            role="list"
            aria-label="Repository list"
            data-testid="repository-items-container"
          >
            {displayedRepositories.map(repo => {
              const isSelected = selectedRepoId === repo.id
              // Count: selected (always open, counts as 1) + number of other open repos
              // For non-selected repos, this tells them how many are already open
              const otherOpenCount = openRepoIds.size

              return (
                <RepositoryItem
                  key={repo.id}
                  repository={repo}
                  isSelected={isSelected}
                  onClick={handleRepositoryClick}
                  isOpen={openRepoIds.has(repo.id)}
                  onOpenChange={(open) => handleCollapseChange(repo.id, open)}
                  openCount={otherOpenCount}
                />
              )
            })}
            
            {/* Show "more" indicator if there are hidden repositories */}
            {hasMore && (
              <div className="mt-3 border-t pt-3 text-center text-xs text-muted-foreground">
                <p>+{repositories.length - MAX_REPOSITORIES} more repositories</p>
                <p className="text-xs mt-1">Use search to find more</p>
              </div>
            )}
          </ul>
        )}
      </ScrollArea>
    </nav>
  )
}

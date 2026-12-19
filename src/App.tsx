import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { useMemo, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Fuse from 'fuse.js'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { useBooks, useProfiles, useSettings } from './services/queries'
import { BookCard } from './components/BookCard'
import { BookRow } from './components/BookRow'
import { RequireAuth } from './components/RequireAuth'
import { Header } from './components/Header'
import { BackToTop } from './components/BackToTop'
import { LoginPage } from './pages/LoginPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { AboutPage } from './pages/AboutPage'
import { ChangelogPage } from './pages/ChangelogPage'
import { ProfilePage } from './pages/ProfilePage'
import { StatsPage } from './pages/StatsPage'
import { AddBookPage } from './pages/AddBookPage'
import { BookDetailsPage } from './pages/BookDetailsPage'
import { EditBookPage } from './pages/EditBookPage'
import { BulkEditPage } from './pages/BulkEditPage'
import { DatabasePage } from './pages/DatabasePage'
import { ActivityPage } from './pages/ActivityPage'
import { AdminPage } from './pages/AdminPage'
import { MyBooksPage } from './pages/MyBooksPage'
import { LanguageCheckboxes } from './components/LanguageCheckboxes'
import { LANGUAGE_CODES, OTHER_LANGUAGES_VALUE } from './constants/languages'

const SESSION_KEY = 'home_filters'

type FilterState = {
  search: string
  filterValue: string
  categoryFilter: string
  languageFilter: string[]
  locationFilter: string[]
  ownerFilter: string
  sortBy: 'recent' | 'title' | 'author' | 'owner'
  viewMode: 'grid' | 'compact'
  hideMyBooks: boolean
}

function loadFilters(): Partial<FilterState> {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveFilters(state: FilterState) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

function Home() {
  const { t } = useTranslation()
  const { user, profile } = useAuth()
  const { data: books = [] } = useBooks()
  const { data: profiles = [] } = useProfiles()
  const { data: settings } = useSettings()
  const isApproved = !!profile?.approved

  const saved = loadFilters()

  const [search, setSearch] = useState(saved.search ?? '')
  const [filterValue, setFilterValue] = useState(saved.filterValue ?? 'all')
  const [categoryFilter, setCategoryFilter] = useState(saved.categoryFilter ?? 'all')
  const [languageFilter, setLanguageFilter] = useState<string[]>(saved.languageFilter ?? [])
  const [locationFilter, setLocationFilter] = useState<string[]>(saved.locationFilter ?? [])
  const [ownerFilter, setOwnerFilter] = useState(saved.ownerFilter ?? 'all')
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'author' | 'owner'>(saved.sortBy ?? 'recent')
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>(saved.viewMode ?? 'grid')
  const [hideMyBooks, setHideMyBooks] = useState(saved.hideMyBooks ?? true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Persist filters to sessionStorage on every change
  useEffect(() => {
    saveFilters({ search, filterValue, categoryFilter, languageFilter, locationFilter, ownerFilter, sortBy, viewMode, hideMyBooks })
  }, [search, filterValue, categoryFilter, languageFilter, locationFilter, ownerFilter, sortBy, viewMode, hideMyBooks])

  const activeBooks = books.filter((book) => !book.archived)

  // Search = exact (accent- and case-insensitive) substring match across title, author,
  // tags and description, plus light typo tolerance on title/author/tags only. Fuzzy
  // matching the long description field is what made short words like "beso" match
  // almost everything, so descriptions are exact-match only.
  const fuse = useMemo(
    () =>
      new Fuse(activeBooks, {
        keys: [
          { name: 'title', weight: 0.5 },
          { name: 'author', weight: 0.3 },
          { name: 'tags', weight: 0.2 },
        ],
        threshold: 0.2,
        ignoreLocation: true,
      }),
    [activeBooks]
  )

  const matchedIds = useMemo(() => {
    const term = search.trim()
    if (!term) return null
    const norm = (v: string) =>
      v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    const needle = norm(term)
    const ids = new Set<string>()
    for (const book of activeBooks) {
      const haystack = norm(
        [book.title, book.author, book.description, ...(book.tags ?? [])].filter(Boolean).join(' \n ')
      )
      if (haystack.includes(needle)) ids.add(book.id)
    }
    // Typo tolerance only for longer words (a short word like "beso" is one typo away from many others)
    if (needle.length >= 5) {
      for (const result of fuse.search(term)) ids.add(result.item.id)
    }
    return ids
  }, [fuse, search, activeBooks])

  const filteredBooks = activeBooks
    .filter((book) => {
      const matchesSearch = !matchedIds || matchedIds.has(book.id)

      const matchesFilter =
        filterValue === 'all' ||
        (filterValue === 'available' &&
          !book.isBorrowed &&
          book.status !== 'Fuera de circulación') ||
        (filterValue === 'borrowed' && book.isBorrowed) ||
        (filterValue === 'blocked' &&
          book.status === 'Fuera de circulación') ||
        (filterValue === 'gift' && book.listing_type === 'gift') ||
        (filterValue === 'sale' && book.listing_type === 'sale')

      const matchesCategory = categoryFilter === 'all' || book.category === categoryFilter
      const matchesLanguage =
        languageFilter.length === 0 ||
        (book.languages ?? []).some(
          (l) =>
            languageFilter.includes(l) ||
            (languageFilter.includes(OTHER_LANGUAGES_VALUE) && !(LANGUAGE_CODES as readonly string[]).includes(l))
        )
      const matchesOwnBooks = !hideMyBooks || book.owner_id !== user?.id
      const matchesOwner = ownerFilter === 'all' || book.owner_id === ownerFilter
      const ownerLocation = profiles.find((p) => p.id === book.owner_id)?.location ?? ''
      const matchesLocation =
        locationFilter.length === 0 ||
        (ownerLocation !== '' && locationFilter.includes(ownerLocation))

      return matchesSearch && matchesFilter && matchesCategory && matchesLanguage && matchesOwnBooks && matchesOwner && matchesLocation
    })
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title, 'es')
      if (sortBy === 'author') return (a.author ?? '').localeCompare(b.author ?? '', 'es')
      if (sortBy === 'owner') {
        const nameA = profiles.find((p) => p.id === a.owner_id)?.name ?? ''
        const nameB = profiles.find((p) => p.id === b.owner_id)?.name ?? ''
        return nameA.localeCompare(nameB, 'es')
      }
      return (b.created_at ?? '').localeCompare(a.created_at ?? '')
    })

  const filteredBookIds = filteredBooks.map((b) => b.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6">
        <Header />

        {profile && !isApproved && (
          <div className="mb-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {settings?.pending_message || t('home.pendingApproval')}
          </div>
        )}

        {isApproved && (
          <div className="mb-6 flex flex-wrap gap-2">
            <Link to="/add">
              <button className="rounded-md bg-brand px-4 py-2 font-medium text-white hover:opacity-90">
                {t('home.addBook')}
              </button>
            </Link>
            <Link to="/bulk-edit">
              <button className="rounded-md bg-gray-100 px-4 py-2 font-medium text-gray-800 hover:bg-gray-200">
                {t('home.bulkEdit')}
              </button>
            </Link>
            <Link to="/database">
              <button className="rounded-md bg-gray-100 px-4 py-2 font-medium text-gray-800 hover:bg-gray-200">
                {t('home.databaseView')}
              </button>
            </Link>
          </div>
        )}

        {/* SEARCH + FILTERS — collapsible panel */}
        {(() => {
          const locations = Array.from(new Set(profiles.filter((p) => p.location && !p.deleted).map((p) => p.location!)))
          const activeFilterCount = [
            filterValue !== 'all',
            categoryFilter !== 'all',
            languageFilter.length > 0,
            locationFilter.length > 0,
            ownerFilter !== 'all',
            sortBy !== 'recent',
            hideMyBooks,
          ].filter(Boolean).length

          const clearAll = () => {
            setFilterValue('all')
            setCategoryFilter('all')
            setLanguageFilter([])
            setLocationFilter([])
            setOwnerFilter('all')
            setSortBy('recent')
            setHideMyBooks(false)
          }

          return (
            <div className="mb-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
              {/* Search row — always visible */}
              <div className="flex items-center gap-2 px-3 py-2.5">
                <svg className="h-4 w-4 shrink-0 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  placeholder={t('home.searchPlaceholder')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setFiltersOpen((o) => !o)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm font-medium transition-colors ${
                    activeFilterCount > 0
                      ? 'border-purple-300 bg-purple-50 text-purple-700'
                      : 'border-gray-300 bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
                  </svg>
                  {t('home.filtersButton')}
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] font-semibold text-white leading-none">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Collapsible filter panel */}
              {filtersOpen && (
                <div className="flex flex-col gap-4 border-t border-gray-200 px-3.5 pb-4 pt-3.5">
                  {/* Row 1: selects */}
                  <div className="flex flex-wrap gap-x-4 gap-y-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('home.statusFilterLabel')}</span>
                      <select
                        value={filterValue}
                        onChange={(e) => setFilterValue(e.target.value)}
                        className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-800 appearance-none pr-7"
                        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
                      >
                        <option value="all">{t('home.allStatus')}</option>
                        <option value="available">{t('home.available')}</option>
                        <option value="borrowed">{t('home.borrowed')}</option>
                        <option value="blocked">{t('home.blocked')}</option>
                        <option value="gift">{t('bookCard.gift')}</option>
                        <option value="sale">{t('bookCard.sale')}</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('home.categoryFilterLabel')}</span>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-800 appearance-none pr-7"
                        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
                      >
                        <option value="all">{t('home.allCategories')}</option>
                        <option value="infantil">{t('categories.infantil')}</option>
                        <option value="juvenil">{t('categories.juvenil')}</option>
                        <option value="adultos">{t('categories.adultos')}</option>
                        <option value="comic">{t('categories.comic')}</option>
                        <option value="poesia">{t('categories.poesia')}</option>
                        <option value="arte">{t('categories.arte')}</option>
                        <option value="idiomas">{t('categories.idiomas')}</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('home.ownerFilterLabel')}</span>
                      <select
                        value={ownerFilter}
                        onChange={(e) => setOwnerFilter(e.target.value)}
                        className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-800 appearance-none pr-7"
                        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
                      >
                        <option value="all">{t('home.allOwners')}</option>
                        {profiles.filter((p) => !p.deleted).map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('home.sortLabel')}</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'recent' | 'title' | 'author' | 'owner')}
                        className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-800 appearance-none pr-7"
                        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
                      >
                        <option value="recent">{t('home.sortRecent')}</option>
                        <option value="title">{t('home.sortTitle')}</option>
                        <option value="author">{t('home.sortAuthor')}</option>
                        <option value="owner">{t('home.sortOwner')}</option>
                      </select>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-gray-100" />

                  {/* Row 2: Idioma chips */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('home.languageFilterLabel')}</span>
                    <div className="flex flex-wrap gap-1.5">
                      <LanguageCheckboxes value={languageFilter} onChange={setLanguageFilter} includeOthers chipStyle />
                    </div>
                  </div>

                  {/* Row 3: Ubicación chips — only if at least one profile has a location */}
                  {locations.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('home.locationFilterLabel')}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {locations.sort().map((loc) => {
                          const active = locationFilter.includes(loc)
                          return (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => setLocationFilter(active ? locationFilter.filter((l) => l !== loc) : [...locationFilter, loc])}
                              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                                active
                                  ? 'border-purple-300 bg-purple-50 font-medium text-purple-700'
                                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                              }`}
                            >
                              {loc}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Divider */}
                  <div className="h-px bg-gray-100" />

                  {/* Footer: toggle + count + clear */}
                  <div className="flex items-center justify-between gap-4">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 select-none">
                      <input
                        type="checkbox"
                        checked={hideMyBooks}
                        onChange={(e) => setHideMyBooks(e.target.checked)}
                        className="accent-purple-600"
                      />
                      {t('home.hideMyBooks')}
                    </label>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">
                        {t('home.filtersResultCount', { count: filteredBooks.length })}
                      </span>
                      {activeFilterCount > 0 && (
                        <button
                          type="button"
                          onClick={clearAll}
                          className="text-xs text-gray-400 underline underline-offset-2 hover:text-gray-600"
                        >
                          {t('home.filtersClearAll')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })()}

        {/* VIEW TOGGLE + BOOK LIST */}
        <div className="mb-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            title={t('home.viewGrid')}
            aria-pressed={viewMode === 'grid'}
            className={`rounded-md px-3 py-1.5 text-sm ${viewMode === 'grid' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            ⊞
          </button>
          <button
            type="button"
            onClick={() => setViewMode('compact')}
            title={t('home.viewCompact')}
            aria-pressed={viewMode === 'compact'}
            className={`rounded-md px-3 py-1.5 text-sm ${viewMode === 'compact' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            ☰
          </button>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                navList={filteredBookIds}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
            {filteredBooks.map((book) => (
              <BookRow
                key={book.id}
                book={book}
                navList={filteredBookIds}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )

}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/my-books" element={<RequireAuth><MyBooksPage /></RequireAuth>} />
          <Route path="/stats" element={<RequireAuth><StatsPage /></RequireAuth>} />
          <Route path="/activity" element={<RequireAuth><ActivityPage /></RequireAuth>} />
          <Route path="/add" element={<RequireAuth><AddBookPage /></RequireAuth>} />
          <Route path="/bulk-edit" element={<RequireAuth><BulkEditPage /></RequireAuth>} />
          <Route path="/database" element={<RequireAuth><DatabasePage /></RequireAuth>} />
          <Route path="/book/:id" element={<RequireAuth><BookDetailsPage /></RequireAuth>} />
          <Route path="/book/:id/edit" element={<RequireAuth><EditBookPage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
        </Routes>
        <BackToTop />
      </BrowserRouter>
    </AuthProvider>
  )
}

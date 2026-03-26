import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Navigation } from '../components/Navigation';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { SeverityBadge } from '../components/SeverityBadge';
import { bugsAPI, Bug, BugStatus, Priority } from '../services/api';
import { Search, Eye, Plus, Filter, X, Bug as BugIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export const AllBugs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<BugStatus | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [showFilters, setShowFilters] = useState(true);
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchBugs = async (showLoading = true) => {
      try {
        if (showLoading) setLoading(true);
        const filters: { status?: string; priority?: string; search?: string } = {};
        if (statusFilter !== 'All') filters.status = statusFilter;
        if (priorityFilter !== 'All') filters.priority = priorityFilter;
        if (searchTerm) filters.search = searchTerm;
        const data = await bugsAPI.getAll(filters);
        if (isMounted) setBugs(data);
      } catch (error: any) {
        if (isMounted && showLoading) toast.error(error.message || 'Failed to load bugs');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchBugs(true);

    const interval = setInterval(() => {
      fetchBugs(false);
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [statusFilter, priorityFilter, searchTerm]);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setPriorityFilter('All');
    toast.success('Filters cleared');
  };

  const hasActiveFilters = searchTerm || statusFilter !== 'All' || priorityFilter !== 'All';

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navigation />
      
      <main className="pt-16">
        <div className="max-w-[1400px] mx-auto px-6 py-8">
          {/* Page Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="text-[32px] font-bold text-[#212529]">All Bugs</h1>
              <p className="text-[#6C757D] mt-1">
                {bugs.length} bug{bugs.length !== 1 ? 's' : ''} found
              </p>
            </div>
            <Link
              to="/report"
              className="h-10 px-5 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white font-medium rounded-md transition-all flex items-center gap-2 hover:shadow-lg hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Report Bug
            </Link>
          </motion.div>

          {/* Filter Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] mb-6 overflow-hidden"
          >
            <div className="p-4 border-b border-[#DEE2E6] flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#6C757D]" />
                <span className="text-sm font-semibold text-[#212529]">Filters</span>
                {hasActiveFilters && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="px-2 py-0.5 bg-[#0D6EFD] text-white text-xs rounded-full"
                  >
                    Active
                  </motion.span>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="text-sm text-[#0D6EFD] hover:text-[#0A58CA] font-medium"
              >
                {showFilters ? 'Hide' : 'Show'}
              </button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-4">
                      {/* Search */}
                      <div className="relative flex-1 min-w-[250px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6C757D]" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search by ID or title..."
                          className="w-full h-10 pl-10 pr-10 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                        />
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C757D] hover:text-[#212529]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Status Filter */}
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as BugStatus | 'All')}
                        className="h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                      >
                        <option value="All">All Status</option>
                        <option value="Open">Open</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Fixed">Fixed</option>
                        <option value="Closed">Closed</option>
                      </select>

                      {/* Priority Filter */}
                      <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value as Priority | 'All')}
                        className="h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                      >
                        <option value="All">All Priority</option>
                        <option value="Urgent">Urgent</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>

                      {hasActiveFilters && (
                        <motion.button
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          onClick={clearFilters}
                          className="text-sm text-[#DC3545] hover:text-[#DC3545]/80 font-medium flex items-center gap-1 hover:underline"
                        >
                          <X className="w-4 h-4" />
                          Clear
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Bugs Table */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] overflow-hidden hover:shadow-md transition-shadow"
          >
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-[#0D6EFD]" />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#F8F9FA] border-b border-[#DEE2E6]">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Bug ID</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Title</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Severity</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Priority</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Reopen</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Reporter</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Assignee</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEE2E6]">
                      <AnimatePresence mode="popLayout">
                        {bugs.map((bug, index) => (
                          <motion.tr
                            key={bug.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: index * 0.03 }}
                            className={`h-14 hover:bg-[#E7F3FF] transition-all group ${bug.priority === 'Urgent' ? 'border-l-4 border-l-[#DC3545]' : ''}`}
                          >
                            <td className="px-4 py-3 text-sm font-medium text-[#212529]">#{bug.id}</td>
                            <td className="px-4 py-3">
                              <div>
                                <div className="text-sm text-[#212529] font-medium group-hover:text-[#0D6EFD] transition-colors">{bug.title}</div>
                                <div className="text-xs text-[#6C757D]">{bug.module}</div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm"><SeverityBadge severity={bug.severity} /></td>
                            <td className="px-4 py-3 text-sm"><PriorityBadge priority={bug.priority} /></td>
                            <td className="px-4 py-3 text-sm"><StatusBadge status={bug.status} /></td>
                            <td className="px-4 py-3 text-sm">
                              {bug.reopen_count > 0 ? (
                                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                                  className="inline-flex items-center justify-center rounded-xl px-2 py-1 text-xs font-medium bg-[#FFC107] text-[#212529]">
                                  {bug.reopen_count}x
                                </motion.span>
                              ) : <span className="text-[#6C757D]">-</span>}
                            </td>
                            <td className="px-4 py-3 text-sm text-[#6C757D]">{bug.reporter_name || '-'}</td>
                            <td className="px-4 py-3 text-sm text-[#6C757D]">{bug.assignee_name || 'Unassigned'}</td>
                            <td className="px-4 py-3 text-sm text-[#6C757D]">{new Date(bug.created_at).toLocaleDateString()}</td>
                            <td className="px-4 py-3 text-sm">
                              <Link to={`/bugs/${bug.id}`}
                                className="inline-flex items-center gap-1 text-[#0D6EFD] hover:text-[#0A58CA] font-medium opacity-0 group-hover:opacity-100 transition-all hover:gap-2">
                                <Eye className="w-4 h-4" />
                                View
                              </Link>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>

                {bugs.length === 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                    <BugIcon className="w-16 h-16 mx-auto text-[#DEE2E6] mb-4" />
                    <p className="text-[#6C757D] text-lg mb-2">No bugs found</p>
                    <p className="text-[#6C757D] text-sm mb-6">Try adjusting your filters or search terms</p>
                    {hasActiveFilters && (
                      <button onClick={clearFilters}
                        className="px-4 py-2 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white rounded-md transition-colors">
                        Clear Filters
                      </button>
                    )}
                  </motion.div>
                )}

                {bugs.length > 0 && (
                  <div className="border-t border-[#DEE2E6] px-6 py-4 flex items-center justify-between bg-[#F8F9FA]">
                    <p className="text-sm text-[#6C757D]">
                      Showing <span className="font-semibold text-[#212529]">{bugs.length}</span> bug{bugs.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

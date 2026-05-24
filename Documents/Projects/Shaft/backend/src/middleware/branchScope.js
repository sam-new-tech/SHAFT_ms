/**
 * For supervisors: force branch_id filter to their branch.
 * Managers may pass any branch_id; drivers use driver scope in services.
 */
export function applyBranchScope(filters, user) {
  const scoped = { ...filters };
  if (user.role === 'supervisor') {
    scoped.branch_id = user.branch_id;
  }
  return scoped;
}

export function canAccessBranch(user, branchId) {
  if (user.role === 'manager') return true;
  if (user.role === 'supervisor') return user.branch_id === branchId;
  return user.branch_id === branchId;
}

import { useUserStore } from '@/shared/stores/userStore';
import { useJobsStore } from '@/features/jobs/stores/jobsStore';
import { useMatchJobsStore } from '@/features/jobs/stores/matchJobsStore';
import { useSavedJobsStore } from '@/features/jobs/stores/savedJobsStore';
import { usePublishedJobsStore } from '@/features/jobs/stores/publishedJobsStore';
import type { Router } from 'vue-router';

export function clearAllStores() {
	const userStore = useUserStore();
	const jobsStore = useJobsStore();
	const matchJobsStore = useMatchJobsStore();
	const savedJobsStore = useSavedJobsStore();
	const publishedJobsStore = usePublishedJobsStore();

	userStore.cleanUser();
	jobsStore.setJobs(null);
	matchJobsStore.setJobs(null);
	matchJobsStore.clearFilters();
	savedJobsStore.setJobs(null);
	publishedJobsStore.setJobs(null);
}

export function logout(router: Router) {
	localStorage.removeItem('token');
	clearAllStores();
	router.replace('/');
}

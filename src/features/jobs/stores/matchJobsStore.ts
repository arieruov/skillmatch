import { defineStore } from 'pinia';
import { ref } from 'vue';

interface dataInterface {
	id: string;
	job_title: string;
	company: string;
	location: string;
	salary: string;
	job_type: string;
	work_mode: string;
	experience: string;
	description: string;
	skills: string;
	similarity: number;
}

export const useMatchJobsStore = defineStore('matchJobs', () => {
	const matchJobsData = ref<dataInterface[] | null>(null);
	const searchFilters = ref({
		skills: '',
		experience: '',
		workMode: '',
	});

	function setJobs(data: dataInterface[] | null) {
		matchJobsData.value = data;
	}

	function setFilters(filters: { skills: string; experience: string; workMode: string }) {
		searchFilters.value = filters;
	}

	function clearFilters() {
		searchFilters.value = {
			skills: '',
			experience: '',
			workMode: '',
		};
	}

	return { matchJobsData, searchFilters, setJobs, setFilters, clearFilters };
});

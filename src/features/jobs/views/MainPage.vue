<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/shared/stores/userStore';
import { useJobsStore } from '@/features/jobs/stores/jobsStore';
import ScreenLayout from '@/shared/components/ScreenLayout.vue';
import SectionGroup from '@/shared/components/SectionGroup.vue';
import JobCard from '@/features/jobs/components/JobCard.vue';

const token = localStorage.getItem('token');
const router = useRouter();
const userStore = useUserStore();
const jobsStore = useJobsStore();

onMounted(async () => {
	try {
		const hasSkills = userStore.userData?.skills ? true : false;

		let response = null;

		if (hasSkills) {
			response = await fetch(`${import.meta.env.VITE_API_URL}/api/job/matchJobs`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					skills: userStore.userData?.skills,
					filterSimZero: false,
				}),
			});
		} else {
			response = await fetch(`${import.meta.env.VITE_API_URL}/api/job/getAllOffers`, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});
		}

		const data = await response.json();
		console.log(data);

		if (!response.ok) {
			const error = new Error(data.error || '/app: Error al traer las ofertas');
			// @ts-ignore
			error.validToken = data.validToken;
			throw error;
		}

		// Si tiene skills, matchJobs devuelve { jobs: [...] }, si no, getAllOffers devuelve directamente el array
		jobsStore.setJobs(hasSkills ? data.jobs : data);
	} catch (error: any) {
		if (error.validToken === false) {
			alert('/publish-offer: Token Invalido');
			localStorage.removeItem('token');
			userStore.cleanUser();
			router.push('/');
		}

		alert(error.message);
	}
});
</script>

<template>
	<ScreenLayout>
		<div class="mb-8">
			<h1 className="text-3xl font-bold mb-2">Ofertas de Trabajo</h1>
			<p className="text-slate-600">Explora todas las oportunidades disponibles</p>
		</div>

		<SectionGroup v-if="Array.isArray(jobsStore.jobsData) && jobsStore.jobsData.length > 0">
			<JobCard
				v-for="job in jobsStore.jobsData"
				:key="job.id"
				:id="job.id"
				:jobTitle="job.job_title"
				:company="job.company"
				:location="job.location"
				:salary="job.salary"
				:jobType="job.job_type"
				:workMode="job.work_mode"
				:experience="job.experience"
				:description="job.description"
				:skills="job.skills"
			/>
		</SectionGroup>
	</ScreenLayout>
</template>

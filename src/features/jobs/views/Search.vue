<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Search, ArrowDown } from 'lucide-vue-next';
import { useUserStore } from '@/shared/stores/userStore';
import { useMatchJobsStore } from '@/features/jobs/stores/matchJobsStore';
import ScreenLayout from '@/shared/components/ScreenLayout.vue';
import SectionGroup from '@/shared/components/SectionGroup.vue';
import JobCard from '@/features/jobs/components/JobCard.vue';
import EmptyState from '@/shared/components/EmptyState.vue';

const token = localStorage.getItem('token');
const router = useRouter();
const matchJobsStore = useMatchJobsStore();
const userStore = useUserStore();
const skills = ref('');
const experience = ref('');
const workMode = ref('');
const hasSearched = ref(false);

// Restaurar filtros desde el store al montar el componente
onMounted(() => {
	if (matchJobsStore.searchFilters) {
		skills.value = matchJobsStore.searchFilters.skills;
		experience.value = matchJobsStore.searchFilters.experience;
		workMode.value = matchJobsStore.searchFilters.workMode;
	}

	// Si hay datos en el store, significa que ya se hizo una búsqueda
	if (matchJobsStore.matchJobsData && matchJobsStore.matchJobsData.length >= 0) {
		hasSearched.value = true;
	}
});

const showJobs = computed(() => {
	return Array.isArray(matchJobsStore.matchJobsData) && matchJobsStore.matchJobsData.length > 0;
});

const showEmptyResults = computed(() => {
	return hasSearched.value && !showJobs.value;
});

async function getMatchOffers() {
	if (!skills.value || skills.value.trim() === '') {
		// Vaciar el store y resetear el estado de búsqueda
		matchJobsStore.setJobs(null);
		matchJobsStore.clearFilters();
		hasSearched.value = false;
		return;
	}

	try {
		// Guardar los filtros en el store antes de hacer la petición
		matchJobsStore.setFilters({
			skills: skills.value,
			experience: experience.value,
			workMode: workMode.value,
		});

		const response = await fetch(`${import.meta.env.VITE_API_URL}/api/job/matchJobs`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				skills: skills.value,
				filterSimZero: true,
				experience: experience.value,
				workMode: workMode.value,
			}),
		});

		const data = await response.json();

		if (!response.ok) {
			const error = new Error(data.error || 'Search: Error al traer las ofertas');
			// @ts-ignore
			error.validToken = data.validToken;
			throw error;
		}

		matchJobsStore.setJobs(data.jobs);
		hasSearched.value = true;
		console.log(data.jobs);
		console.log(matchJobsStore.matchJobsData);
	} catch (error: any) {
		if (error.validToken === false) {
			alert('Search: Token Invalido');
			localStorage.removeItem('token');
			userStore.cleanUser();
			router.push('/');
		}

		alert(error.message);
	}
}
</script>

<template>
	<ScreenLayout>
		<div class="mb-8">
			<h1 class="mb-2 text-3xl font-bold">Búsqueda por Habilidades</h1>
			<p class="text-slate-600">Encuentra ofertas que coincidan con tus habilidades</p>
		</div>

		<form class="mb-8" @submit.prevent="getMatchOffers">
			<div class="flex flex-col gap-4">
				<!-- Search bar -->
				<div
					class="flex gap-4 rounded-lg border border-slate-300 bg-slate-50 p-2 shadow-sm transition hover:shadow-lg"
				>
					<div class="relative flex-1">
						<Search
							class="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-slate-400"
						/>
						<input
							class="w-full rounded-md border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-slate-700 transition focus:ring-2 focus:ring-violet-400 focus:outline-none"
							type="text"
							placeholder="¿Qué habilidades tienes? (ej: Excel, Python, Marketing...)"
							v-model="skills"
						/>
					</div>
					<button
						class="flex items-center justify-center rounded-lg bg-violet-600 px-5 py-3 font-semibold text-white shadow transition hover:cursor-pointer hover:bg-violet-700 focus:ring-2 focus:ring-violet-400 focus:outline-none active:bg-violet-800"
						type="submit"
					>
						Buscar
					</button>
				</div>

				<!-- Filters -->
				<div class="flex gap-4">
					<div class="relative flex-1">
						<label
							class="mb-2 block px-1 text-sm font-medium text-slate-700"
							for="experience"
						>
							Nivel de experiencia
						</label>
						<select
							class="w-full appearance-none rounded-lg border border-slate-300 bg-white px-4 py-3 pr-10 text-slate-700 transition hover:cursor-pointer focus:ring-2 focus:ring-violet-400 focus:outline-none"
							id="experience"
							v-model="experience"
						>
							<option value="">Todos los niveles</option>
							<option value="Nivel de entrada">Nivel de entrada</option>
							<option value="Junior">Junior</option>
							<option value="Intermedio">Intermedio</option>
							<option value="Senior">Senior</option>
						</select>
						<span
							class="pointer-events-none absolute right-3 bottom-3 flex items-center"
						>
							<ArrowDown class="h-5 w-5 text-slate-400" />
						</span>
					</div>

					<div class="relative flex-1">
						<label
							class="mb-2 block px-1 text-sm font-medium text-slate-700"
							for="work-mode"
						>
							Modo de trabajo
						</label>
						<select
							class="w-full appearance-none rounded-lg border border-slate-300 bg-white px-4 py-3 pr-10 text-slate-700 transition hover:cursor-pointer focus:ring-2 focus:ring-violet-400 focus:outline-none"
							id="work-mode"
							v-model="workMode"
						>
							<option value="">Todas las modalidades</option>
							<option value="Presencial">Presencial</option>
							<option value="Hibrido">Híbrido</option>
							<option value="Remoto">Remoto</option>
						</select>
						<span
							class="pointer-events-none absolute right-3 bottom-3 flex items-center"
						>
							<ArrowDown class="h-5 w-5 text-slate-400" />
						</span>
					</div>
				</div>
			</div>
		</form>

		<!-- Empty state: Primera vez -->
		<EmptyState
			v-if="!hasSearched"
			icon="search"
			title="Realiza una búsqueda para ver las ofertas"
			description="Ingresa las habilidades que posees y opcionalmente filtra por experiencia y modalidad de trabajo."
		/>

		<!-- Empty state: Sin resultados -->
		<EmptyState
			v-else-if="showEmptyResults"
			icon="empty"
			title="No se encontraron ofertas"
			description="No hay ofertas que coincidan con los parámetros de búsqueda. Intenta ajustar los filtros o cambiar las habilidades."
		/>

		<!-- Resultados -->
		<SectionGroup v-else-if="showJobs">
			<JobCard
				v-for="job in matchJobsStore.matchJobsData"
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

<script setup lang="ts">
import { Search, FileQuestion } from 'lucide-vue-next';

const props = defineProps<{
	icon?: 'search' | 'empty';
	title: string;
	description?: string;
}>();
</script>

<template>
	<div class="flex flex-col items-center justify-center px-4 py-16 text-center">
		<div class="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
			<Search v-if="props.icon === 'search'" class="h-10 w-10 text-slate-400" />
			<FileQuestion v-else class="h-10 w-10 text-slate-400" />
		</div>

		<h3 class="mb-2 text-2xl font-semibold text-slate-900">{{ props.title }}</h3>

		<p v-if="props.description" class="max-w-md text-slate-600">
			{{ props.description }}
		</p>
	</div>
</template>

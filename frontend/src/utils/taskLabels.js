const PRIORITY_META = {
    LOW: {
        label: 'Baixa',
        badgeClass: 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle',
    },
    MEDIUM: {
        label: 'Média',
        badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
    },
    HIGH: {
        label: 'Alta',
        badgeClass: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle',
    },
};

const STATUS_META = {
    PENDING: {
        label: 'Pendente',
        badgeClass: 'bg-light text-dark border',
    },
    IN_PROGRESS: {
        label: 'Em andamento',
        badgeClass: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle',
    },
    COMPLETED: {
        label: 'Concluída',
        badgeClass: 'bg-success-subtle text-success-emphasis border border-success-subtle',
    },
};

function formatDateBr(isoDate) {
    if (!isoDate || typeof isoDate !== 'string') {
        return '';
    }
    const datePart = isoDate.slice(0, 10);
    const parts = datePart.split('-');
    if (parts.length !== 3) {
        return '';
    }
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getSubtaskProgress(subtasks = []) {
    const total = subtasks.length;
    const completed = subtasks.filter((item) => item.status === 'COMPLETED').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
}

export { PRIORITY_META, STATUS_META, formatDateBr, getSubtaskProgress };

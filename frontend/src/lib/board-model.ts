export type Card = {
  id: string;
  title: string;
  details: string;
};

export type Column = {
  id: string;
  title: string;
  cards: Card[];
};

export type BoardState = {
  columns: Column[];
};

export const createInitialBoard = (): BoardState => ({
  columns: [
    {
      id: "backlog",
      title: "Backlog",
      cards: [
        {
          id: "define-launch",
          title: "Define launch scope",
          details: "Agree on the launch goals, audience, and must-have outcomes.",
        },
        {
          id: "competitor-research",
          title: "Research competitor workflows",
          details: "Capture patterns worth borrowing and gaps we can solve.",
        },
      ],
    },
    {
      id: "planned",
      title: "Planned",
      cards: [
        {
          id: "customer-interviews",
          title: "Prepare customer interviews",
          details: "Draft a concise interview guide for five target customers.",
        },
      ],
    },
    {
      id: "in-progress",
      title: "In Progress",
      cards: [
        {
          id: "onboarding-flow",
          title: "Build onboarding flow",
          details: "Create the first-run path with clear progress and recovery.",
        },
      ],
    },
    {
      id: "review",
      title: "Review",
      cards: [
        {
          id: "project-brief",
          title: "Review project brief",
          details: "Check scope, assumptions, and success measures before build.",
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      cards: [
        {
          id: "project-outline",
          title: "Create project outline",
          details: "Map the milestones and owners for the first delivery.",
        },
      ],
    },
  ],
});

export const renameColumn = (
  board: BoardState,
  columnId: string,
  title: string,
): BoardState => ({
  columns: board.columns.map((column) =>
    column.id === columnId ? { ...column, title } : column,
  ),
});

export const addCard = (
  board: BoardState,
  columnId: string,
  card: Card,
): BoardState => ({
  columns: board.columns.map((column) =>
    column.id === columnId
      ? { ...column, cards: [...column.cards, card] }
      : column,
  ),
});

export const deleteCard = (
  board: BoardState,
  cardId: string,
): BoardState => ({
  columns: board.columns.map((column) => ({
    ...column,
    cards: column.cards.filter((card) => card.id !== cardId),
  })),
});

export const moveCard = (
  board: BoardState,
  cardId: string,
  targetColumnId: string,
): BoardState => {
  const sourceColumn = board.columns.find((column) =>
    column.cards.some((card) => card.id === cardId),
  );
  const targetColumn = board.columns.find(
    (column) => column.id === targetColumnId,
  );

  if (!sourceColumn || !targetColumn) {
    return board;
  }

  const card = sourceColumn.cards.find((item) => item.id === cardId);
  if (!card || sourceColumn.id === targetColumnId) {
    return board;
  }

  return {
    columns: board.columns.map((column) => {
      if (column.id === sourceColumn.id) {
        return {
          ...column,
          cards: column.cards.filter((item) => item.id !== cardId),
        };
      }

      if (column.id === targetColumnId) {
        return { ...column, cards: [...column.cards, card] };
      }

      return column;
    }),
  };
};

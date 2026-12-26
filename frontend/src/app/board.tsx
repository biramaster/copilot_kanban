"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FormEvent, useState } from "react";
import {
  addCard,
  createInitialBoard,
  deleteCard,
  moveCard,
  renameColumn,
  type Card,
  type Column,
} from "../lib/board-model";

type CardItemProps = {
  card: Card;
  onDelete: (cardId: string) => void;
};

function CardItem({ card, onDelete }: CardItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `card:${card.id}`,
    data: { cardId: card.id },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`card${isDragging ? " dragging" : ""}`}
      data-testid={`card-${card.id}`}
    >
      <div className="card-top">
        <h3>{card.title}</h3>
        <div className="card-actions">
          <button
            type="button"
            className="drag-handle"
            aria-label={`Drag ${card.title}`}
            data-testid={`drag-${card.id}`}
            {...attributes}
            {...listeners}
          >
            ::
          </button>
          <button
            type="button"
            className="delete-button"
            aria-label={`Delete ${card.title}`}
            onClick={() => onDelete(card.id)}
          >
            ×
          </button>
        </div>
      </div>
      <p>{card.details}</p>
    </article>
  );
}

type ColumnViewProps = {
  column: Column;
  onRename: (columnId: string, title: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
  onDeleteCard: (cardId: string) => void;
};

function ColumnView({
  column,
  onRename,
  onAddCard,
  onDeleteCard,
}: ColumnViewProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [renameValue, setRenameValue] = useState(column.title);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const { setNodeRef } = useDroppable({
    id: `column:${column.id}`,
    data: { columnId: column.id },
  });

  const handleRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = renameValue.trim();
    if (nextTitle) {
      onRename(column.id, nextTitle);
      setIsRenaming(false);
    }
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextDetails = details.trim();
    if (nextTitle && nextDetails) {
      onAddCard(column.id, nextTitle, nextDetails);
      setTitle("");
      setDetails("");
      setIsAdding(false);
    }
  };

  return (
    <section
      ref={setNodeRef}
      className="column"
      data-testid={`column-${column.id}`}
      aria-label={`${column.title} column`}
    >
      <div className="column-header">
        {isRenaming ? (
          <form className="rename-form" onSubmit={handleRename}>
            <input
              aria-label={`Rename ${column.title}`}
              value={renameValue}
              onChange={(event) => setRenameValue(event.target.value)}
              autoFocus
            />
            <button type="submit">Save</button>
          </form>
        ) : (
          <>
            <div className="column-title">
              <h2>{column.title}</h2>
              <span className="count" aria-label={`${column.cards.length} cards`}>
                {column.cards.length}
              </span>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setRenameValue(column.title);
                setIsRenaming(true);
              }}
            >
              Rename
            </button>
          </>
        )}
      </div>

      <div className="card-list">
        {column.cards.map((card) => (
          <CardItem key={card.id} card={card} onDelete={onDeleteCard} />
        ))}
        {column.cards.length === 0 ? (
          <div className="empty-state">Drop a card here</div>
        ) : null}
      </div>

      {isAdding ? (
        <form className="add-card-form" onSubmit={handleAdd}>
          <input
            aria-label={`Card title for ${column.title}`}
            placeholder="Card title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            autoFocus
          />
          <textarea
            aria-label={`Card details for ${column.title}`}
            placeholder="Details"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            required
          />
          <div className="form-actions">
            <button
              type="button"
              className="cancel"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </button>
            <button type="submit" className="submit">
              Add card
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className="add-card-button"
          onClick={() => setIsAdding(true)}
        >
          + Add card
        </button>
      )}
    </section>
  );
}

export function Board() {
  const [board, setBoard] = useState(createInitialBoard);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const activeCard = board.columns
    .flatMap((column) => column.cards)
    .find((card) => card.id === activeCardId);

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveCardId(String(active.data.current?.cardId ?? ""));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveCardId(null);
    const cardId = String(active.data.current?.cardId ?? "");
    const targetColumnId = String(over?.data.current?.columnId ?? "");
    if (cardId && targetColumnId) {
      setBoard((current) => moveCard(current, cardId, targetColumnId));
    }
  };

  const handleAddCard = (
    columnId: string,
    cardTitle: string,
    details: string,
  ) => {
    setBoard((current) =>
      addCard(current, columnId, {
        id: crypto.randomUUID(),
        title: cardTitle,
        details,
      }),
    );
  };

  return (
    <main className="app-shell">
      <header className="board-header">
        <div>
          <p className="eyebrow">Project workspace</p>
          <h1>Product launch</h1>
        </div>
        <p>
          Keep the launch moving. Rename columns, add focused tasks, and drag
          work as it progresses.
        </p>
      </header>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveCardId(null)}
      >
        <div className="board">
          {board.columns.map((column) => (
            <ColumnView
              key={column.id}
              column={column}
              onRename={(columnId, title) =>
                setBoard((current) =>
                  renameColumn(current, columnId, title),
                )
              }
              onAddCard={handleAddCard}
              onDeleteCard={(cardId) =>
                setBoard((current) => deleteCard(current, cardId))
              }
            />
          ))}
        </div>
        <DragOverlay>
          {activeCard ? (
            <div className="drag-overlay">
              <h3>{activeCard.title}</h3>
              <p>{activeCard.details}</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </main>
  );
}

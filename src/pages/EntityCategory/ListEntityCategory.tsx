import { useNavigate, Link as RouterLink } from "react-router-dom";
import { ColumnProps, EntityCategory } from "../../types";
import React, { useEffect } from "react";
import { useAppDispatch, useEntityCategory, useForm } from "../../hooks";
import {
  DataTable,
  EmptyState,
  FilteredCount,
  ItemRow,
  ListCard,
  ListToolbar,
  Loading,
  PageContainer,
  PageHeader,
  RollingNumber,
  SearchField,
  TableCellStyled,
  ValuePill,
} from "../../components";
import { Button, IconButton, Tooltip } from "@mui/material";
import { AddRounded, DeleteOutline, Diversity3Outlined, EditOutlined } from "@mui/icons-material";
import { setEntityCategoryActive } from "../../store/entityCategory";

const columns: ColumnProps[] = [
  { text: "Código", align: "left", field: "code", sortable: true },
  { text: "Descripción ES", align: "left", field: "descriptionES", sortable: true },
  { text: "Descripción PT", align: "left", field: "descriptionPT", sortable: true },
  { text: "Descripción EN", align: "left", field: "descriptionEN", sortable: true },
];

type SortField = keyof Omit<EntityCategory, "id">;

const normalizeText = (text?: string) =>
  String(text ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const compareValues = (a: EntityCategory, b: EntityCategory, field: SortField) =>
  String(a[field] ?? "").localeCompare(String(b[field] ?? ""), undefined, { numeric: true, sensitivity: "base" });

export const ListEntityCategory: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, entityCategories, getEntityCategories, removeEntityCategory } = useEntityCategory();
  const { filterText, handleInputChange } = useForm({ filterText: "" });

  const [sortField, setSortField] = React.useState<SortField>("code");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("asc");

  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field as SortField);
      setSortDirection("asc");
    }
  };

  const filter = normalizeText(filterText);
  const rows = entityCategories
    .filter((category) =>
      [category.code, category.descriptionES, category.descriptionPT, category.descriptionEN].some((field) =>
        normalizeText(field).includes(filter),
      ),
    )
    .sort((a, b) => {
      const result = compareValues(a, b, sortField);
      return sortDirection === "asc" ? result : -result;
    });

  const onClickUpdate = (item: EntityCategory) => {
    dispatch(setEntityCategoryActive(item));
    navigate(`/entity-category/${item.id}`);
  };

  useEffect(() => {
    getEntityCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {isLoading && <Loading loading />}
      <PageContainer>
        <PageHeader
          icon={<Diversity3Outlined />}
          title="Categorías de terceros"
          meta={
            !isLoading ? (
              <ValuePill>
                <RollingNumber value={rows.length} />
              </ValuePill>
            ) : undefined
          }
          actions={
            <Button variant="contained" component={RouterLink} to="/entity-category/new" startIcon={<AddRounded />}>
              Nuevo
            </Button>
          }
        />
        <ListCard>
          <ListToolbar aside={filterText ? <FilteredCount shown={rows.length} total={entityCategories.length} /> : undefined}>
            <SearchField
              value={filterText}
              onChange={handleInputChange}
              placeholder="Buscar por código o descripción…"
              onSubmit={() => undefined}
            />
          </ListToolbar>
          {!isLoading && rows.length === 0 ? (
            filterText ? (
              <EmptyState title="Sin resultados" hint="Probá con otra búsqueda" />
            ) : (
              <EmptyState icon={<Diversity3Outlined />} title="No hay categorías de terceros" hint="Cargá la primera con «Nuevo»." />
            )
          ) : (
            <DataTable
              key="datatable-entity-categories"
              columns={columns}
              isLoading={isLoading}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={handleSort}
            >
              {rows.map((row) => (
                <ItemRow key={row.id} hover>
                  <TableCellStyled align="left" sx={{ fontWeight: 500, fontFamily: "monospace" }}>{row.code}</TableCellStyled>
                  <TableCellStyled align="left">{row.descriptionES}</TableCellStyled>
                  <TableCellStyled align="left">{row.descriptionPT}</TableCellStyled>
                  <TableCellStyled align="left">{row.descriptionEN}</TableCellStyled>
                  <TableCellStyled align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Tooltip title="Editar">
                      <IconButton aria-label="Editar" onClick={() => onClickUpdate(row)}>
                        <EditOutlined />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton aria-label="Eliminar" onClick={() => removeEntityCategory(row)}>
                        <DeleteOutline />
                      </IconButton>
                    </Tooltip>
                  </TableCellStyled>
                </ItemRow>
              ))}
            </DataTable>
          )}
        </ListCard>
      </PageContainer>
    </>
  );
};

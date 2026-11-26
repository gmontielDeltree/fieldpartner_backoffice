import React, { ChangeEvent, useEffect, useState } from "react";
import { FormActions, FormCard, Loading, PageContainer, PageHeader } from "../../components";
import { Button, Grid, TextField } from "@mui/material";
import { Diversity3Outlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { normalizeEntityCategoryCode, useAppDispatch, useAppSelector, useEntityCategory, useForm } from "../../hooks";
import { EntityCategory } from "../../types";
import { removeEntityCategoryActive } from "../../store/entityCategory";
import Swal from "sweetalert2";

const initialForm: EntityCategory = {
  code: "",
  descriptionES: "",
  descriptionPT: "",
  descriptionEN: "",
};

export const EntityCategoryPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { entityCategoryActive } = useAppSelector((state) => state.entityCategory);
  const isEditing = Boolean(entityCategoryActive);
  const [codeTaken, setCodeTaken] = useState(false);
  const { code, descriptionES, descriptionPT, descriptionEN, formValues, setFormValues, handleInputChange } =
    useForm<EntityCategory>(initialForm);

  const { isLoading, createEntityCategory, updateEntityCategory, entityCategoryCodeExists } = useEntityCategory();

  const onChangeCode = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setCodeTaken(false);
    setFormValues({ ...formValues, code: normalizeEntityCategoryCode(target.value) });
  };

  const onBlurCode = async () => {
    if (isEditing) return;
    const exists = await entityCategoryCodeExists(code);
    setCodeTaken(exists);
    if (exists) {
      Swal.fire({
        title: "Categoría de terceros",
        text: `El código ${code} ya existe.`,
        icon: "warning",
        timer: 2000,
        timerProgressBar: true,
      });
    }
  };

  const onClickCancel = () => {
    dispatch(removeEntityCategoryActive());
    navigate("/entity-categories");
  };

  const onClickSave = () => {
    if (isEditing) updateEntityCategory(formValues);
    else createEntityCategory(formValues);
  };

  useEffect(() => {
    setFormValues(entityCategoryActive ?? initialForm);
  }, [entityCategoryActive, setFormValues]);

  useEffect(() => {
    return () => {
      dispatch(removeEntityCategoryActive());
    };
  }, [dispatch]);

  const incomplete = [code, descriptionES, descriptionPT, descriptionEN].some((value) => !value.trim());

  return (
    <>
      <Loading key="loading-entity-category" loading={isLoading} />
      <PageContainer maxWidth={980}>
        <PageHeader
          icon={<Diversity3Outlined />}
          eyebrow="Maestros · Categorías de terceros"
          title={isEditing ? "Editar categoría de terceros" : "Nueva categoría de terceros"}
          onBack={onClickCancel}
        />
        <FormCard
          title="Datos de la categoría"
          subtitle={
            isEditing
              ? "El código no se puede cambiar: es la clave que usa la app de FieldPartner."
              : "El código no se puede repetir ni cambiar después: es la clave que usa la app de FieldPartner."
          }
          icon={<Diversity3Outlined />}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Código"
                variant="outlined"
                type="text"
                name="code"
                value={code}
                onChange={onChangeCode}
                onBlur={onBlurCode}
                disabled={isEditing}
                error={codeTaken}
                helperText={codeTaken ? "Ya existe" : "Ej.: CONTRACTOR"}
                inputProps={{ maxLength: 40 }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={8} sx={{ display: { xs: "none", sm: "block" } }} />
            <Grid item xs={12} sm={4}>
              <TextField
                label="Descripción ES"
                variant="outlined"
                type="text"
                name="descriptionES"
                value={descriptionES}
                onChange={handleInputChange}
                inputProps={{ maxLength: 60 }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Descripción PT"
                variant="outlined"
                type="text"
                name="descriptionPT"
                value={descriptionPT}
                onChange={handleInputChange}
                inputProps={{ maxLength: 60 }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Descripción EN"
                variant="outlined"
                type="text"
                name="descriptionEN"
                value={descriptionEN}
                onChange={handleInputChange}
                inputProps={{ maxLength: 60 }}
                fullWidth
              />
            </Grid>
          </Grid>
        </FormCard>
        <FormActions>
          <Button variant="outlined" onClick={onClickCancel}>Cancelar</Button>
          <Button variant="contained" color="primary" disabled={codeTaken || incomplete} onClick={onClickSave}>
            {isEditing ? "Actualizar" : "Guardar"}
          </Button>
        </FormActions>
      </PageContainer>
    </>
  );
};

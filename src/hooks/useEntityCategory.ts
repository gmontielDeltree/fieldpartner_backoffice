import { HttpStatusCode } from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { EntityCategory } from '../types';
import { backofficeApi } from '../config';
import { backendErrorMessage } from '../utils/backendError';

const LIST_ROUTE = '/entity-categories';

/** Códigos que el front de FieldPartner busca por sí mismo: borrarlos lo rompe. */
export const ENTITY_CATEGORY_CODES_USED_BY_FRONT = ['CONTRACTOR', 'AGRONOMIST'];

/** El código es la clave que usan las apps: mayúsculas, números y guion bajo. */
export const normalizeEntityCategoryCode = (code: string) =>
  code.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '');

const descriptions = (category: EntityCategory) => ({
  descriptionES: category.descriptionES.trim(),
  descriptionPT: category.descriptionPT.trim(),
  descriptionEN: category.descriptionEN.trim(),
});

export const useEntityCategory = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [entityCategories, setEntityCategories] = useState<EntityCategory[]>([]);

  const getEntityCategories = async () => {
    setIsLoading(true);
    try {
      const response = await backofficeApi.get<EntityCategory[]>('/entity-categories');
      setEntityCategories(response.data);
    } catch (error) {
      console.error(error);
      Swal.fire('Error', backendErrorMessage(error, 'No se encontraron categorías de terceros.'), 'error');
      setEntityCategories([]);
    } finally {
      setIsLoading(false);
    }
  };

  const createEntityCategory = async (newCategory: EntityCategory) => {
    setIsLoading(true);
    try {
      const response = await backofficeApi.post('/entity-categories', {
        code: normalizeEntityCategoryCode(newCategory.code),
        ...descriptions(newCategory),
      });
      if (response.status === HttpStatusCode.Created) {
        Swal.fire('Categoría de terceros', 'Nueva categoría agregada.', 'success');
        navigate(LIST_ROUTE);
      }
    } catch (error) {
      console.error(error);
      Swal.fire('Error', backendErrorMessage(error, 'No se pudo crear la categoría.'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  /** El código no viaja: el back no deja cambiarlo. */
  const updateEntityCategory = async (category: EntityCategory) => {
    if (!category.id) return;
    setIsLoading(true);
    try {
      const response = await backofficeApi.patch(`/entity-categories/${category.id}`, descriptions(category));
      if (response.status === HttpStatusCode.Ok) {
        Swal.fire('Categoría de terceros', 'Actualizada.', 'success');
        navigate(LIST_ROUTE);
      }
    } catch (error) {
      console.error(error);
      Swal.fire('Error', backendErrorMessage(error, 'No se pudo actualizar la categoría.'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const removeEntityCategory = async (category: EntityCategory) => {
    if (!category.id) return;
    const usedByFront = ENTITY_CATEGORY_CODES_USED_BY_FRONT.includes(category.code);
    const { isConfirmed } = await Swal.fire({
      title: `¿Eliminar ${category.descriptionES}?`,
      text: usedByFront
        ? `La app de FieldPartner usa el código ${category.code}: sin esta categoría deja de encontrar esos terceros.`
        : `Se elimina la categoría ${category.code}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
      focusCancel: true,
    });
    if (!isConfirmed) return;
    setIsLoading(true);
    try {
      await backofficeApi.delete(`/entity-categories/${category.id}`);
      Swal.fire('Categoría de terceros', 'Eliminada.', 'success');
      getEntityCategories();
    } catch (error) {
      console.error(error);
      Swal.fire('Error', backendErrorMessage(error, 'No se pudo eliminar la categoría.'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  /** El código es único: chequeo contra el listado; excluye el propio id al editar. */
  const entityCategoryCodeExists = async (code: string, excludeId?: string) => {
    const normalized = normalizeEntityCategoryCode(code);
    if (!normalized) return false;
    try {
      const response = await backofficeApi.get<EntityCategory[]>('/entity-categories');
      return response.data.some(category => category.code === normalized && category.id !== excludeId);
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  return {
    isLoading,
    entityCategories,
    getEntityCategories,
    createEntityCategory,
    updateEntityCategory,
    removeEntityCategory,
    entityCategoryCodeExists,
  };
};

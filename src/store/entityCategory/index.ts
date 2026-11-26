import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { EntityCategory } from '../../types';

export interface EntityCategoryState {
  entityCategoryActive: EntityCategory | null;
}

const initialState: EntityCategoryState = {
  entityCategoryActive: null,
};

export const entityCategorySlice = createSlice({
  name: 'EntityCategories',
  initialState,
  reducers: {
    setEntityCategoryActive: (state, action: PayloadAction<EntityCategory>) => {
      state.entityCategoryActive = action.payload;
    },
    removeEntityCategoryActive: (state) => {
      state.entityCategoryActive = null;
    },
  },
});

export const { setEntityCategoryActive, removeEntityCategoryActive } = entityCategorySlice.actions;

const { createCategoryValidation, updateCategoryValidation } = require('./categoryValidator');
const { createStateValidation, updateStateValidation } = require('./stateValidator');
const { createNewsValidation, updateNewsValidation } = require('./newsValidator');
const { registerUserValidation, createUserValidation, updateUserValidation } = require('./userValidator');
const { loginValidation, registerValidation } = require('./authValidator');
const { createProfileValidation, updateProfileValidation } = require('./profileValidator');

module.exports = {
	// Category validators
	createCategoryValidation,
	updateCategoryValidation,
	
	// State validators
	createStateValidation,
	updateStateValidation,
	
	// News validators
	createNewsValidation,
	updateNewsValidation,
	
	// User validators
	registerUserValidation,
	createUserValidation,
	updateUserValidation,
	
	// Auth validators
	loginValidation,
	registerValidation,
	
	// Profile validators
	createProfileValidation,
	updateProfileValidation
};


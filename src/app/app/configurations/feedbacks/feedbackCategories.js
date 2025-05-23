import { isPayloadAllSet } from "@/util/checkPayload";
import { handleRedirect } from "@/util/redirect";
import axios from "axios";
import React, { Component } from "react";
import Swal from "sweetalert2";
import { BeatLoader } from "react-spinners";

class FeedbackCategoryManager extends Component {
  constructor(props) {
    super(props);
    this.state = {
      categories: [],
      newCategory: {
        name: "",
        description: "",
      },
      editCategory: null,
      loading: true,
    };
  }

  componentDidMount = () => {
    this.getFeedbackCategories();
  };

  getFeedbackCategories = async () => {
    try {
      const response = await axios.get("/api/getFeedbackCategories");
      this.setState({ categories: response.data, loading: false });
    } catch (error) {
      if (error.response && error.response?.status === 401) {
        handleRedirect("/auth/login");
        return;
      }
      console.error("Error fetching system attributes:", error);
      this.setState({ loading: false }); // Make sure to turn off loading on error
    }
  };

  handleInputChange = (event) => {
    const { name, value } = event.target;
    this.setState((prevState) => ({
      newCategory: {
        ...prevState.newCategory,
        [name]: value,
      },
    }));
  };

  handleSaveCategory = async () => {
    const { name, description } = this.state.newCategory;
    const payload = { name, description };

    if (!isPayloadAllSet(payload)) {
      Swal.fire({
        icon: "error",
        title: "Validation Error",
        text: "Please make sure you fill all the fields before submitting.",
      });

      return;
    }

    try {
      await axios.post("/api/saveFeedbackCategory", payload);
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Feedback category saved successfully!",
      });

      this.getFeedbackCategories();

      this.setState({ newCategory: { name: "", description: "" } });
    } catch (error) {
      console.log(error);
    }
  };

  handleEditClick = (category) => {
    this.setState({ editCategory: { ...category } });
  };

  handleEditInputChange = (event) => {
    const { name, value } = event.target;
    this.setState((prevState) => ({
      editCategory: {
        ...prevState.editCategory,
        [name]: value,
      },
    }));
  };

  handleSaveEdit = async () => {
    const { id, name, description } = this.state.editCategory;
    const payload = { id, name, description };

    if (!isPayloadAllSet(payload)) {
      Swal.fire({
        icon: "error",
        title: "Validation Error",
        text: "Please make sure you fill all the fields before submitting.",
      });

      return;
    }

    try {
      await axios.post("/api/saveFeedbackCategory", payload);

      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Feedback category updated successfully!",
      });

      this.getFeedbackCategories();

      this.setState({ editCategory: null });
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong while saving the category.",
      });
    }
  };

  handleCancelEdit = () => {
    this.setState({ editCategory: null });
  };

  render() {
    const { categories, newCategory, editCategory, loading } = this.state;

    if (loading) {
      return (
        <div className="d-flex justify-content-center mt-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    return (
      <div className="container mt-4">
        <div className="container d-flex justify-content-end mb-2">
          <span
            className="btn btn-sm btn-outline-primary"
            onClick={this.props.onClose}
          >
            <i className="bi bi-arrow-left"></i> Back
          </span>
        </div>
        <h2 className="mb-4 text-center h5 pt-2 pb-2 --bg-themed">
          Feedback Category Manager
        </h2>

        {/* Form for Adding New Category */}
        <div className="card shadow-sm mb-5 --bg-themed border border-secondary">
          <div className="card-header bg-primary text-white d-flex justify-content-start align-items-center">
            <i className="bi bi-plus-circle mr-2"></i>
            <h5 className="mb-0">Add New Category</h5>
          </div>
          <div className="card-body">
            <form>
              <div className="mb-3">
                <label className="form-label">Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={newCategory.name}
                  onChange={this.handleInputChange}
                  placeholder="Enter category name"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={newCategory.description}
                  onChange={this.handleInputChange}
                  placeholder="Enter description"
                  rows="3"
                ></textarea>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={this.handleSaveCategory}
              >
                <i className="bi bi-save me-2"></i>Save Category
              </button>
            </form>
          </div>
        </div>

        {/* Existing Categories Section */}
        <div className="card shadow-sm --bg-themed">
          <div className="card-header bg-secondary text-white d-flex justify-content-start align-items-center">
            <i className="bi bi-list-task mr-2"></i>
            <h5 className="mb-0">Existing Categories</h5>
          </div>
          <div className="card-body">
            {categories.length === 0 ? (
              <div className="text-center p-4 border border-secondary rounded">
                <i className="bi bi-folder-x fs-1 text-secondary"></i>
                <p className="mt-3 text-secondary">
                  <strong>No categories added yet.</strong>
                </p>
                <p className="text-secondary">
                  You have not created any feedback categories yet. Once you
                  create them, they will be displayed here for management.
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th className="text-nowrap" style={{ minWidth: "200px" }}>
                        Category Title
                      </th>
                      <th className="text-nowrap" style={{ minWidth: "250px" }}>
                        Description
                      </th>
                      <th className="text-nowrap" style={{ minWidth: "150px" }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => (
                      <tr key={category.id}>
                        <td>{editCategory && editCategory.id === category.id ? (
                          <input
                            type="text"
                            className="form-control"
                            name="name"
                            value={editCategory.name}
                            onChange={this.handleEditInputChange}
                          />
                        ) : (
                          category.name
                        )}</td>
                        <td>{editCategory && editCategory.id === category.id ? (
                          <textarea
                            className="form-control"
                            name="description"
                            value={editCategory.description}
                            onChange={this.handleEditInputChange}
                            rows="2"
                          ></textarea>
                        ) : (
                          category.description
                        )}</td>
                        <td className="text-nowrap">
                          {editCategory && editCategory.id === category.id ? (
                            <>
                              <button
                                className="btn btn-success btn-sm me-2"
                                onClick={this.handleSaveEdit}
                              >
                                <i className="bi bi-check-circle me-1"></i>Save
                              </button>
                              <button
                                className="btn btn-warning btn-sm"
                                onClick={this.handleCancelEdit}
                              >
                                <i className="bi bi-x-circle me-1"></i>Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => this.handleEditClick(category)}
                            >
                              <i className="bi bi-pencil-square me-1"></i>Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="container d-flex justify-content-end mb-2">
          <span
            className="btn btn-sm w-100 btn-outline-danger"
            onClick={this.props.onClose}
          >
            <i className="bi bi-x-circle-fill"></i> Close
          </span>
        </div>
          
        </div>
      </div>
    );
  }
}

export default FeedbackCategoryManager;

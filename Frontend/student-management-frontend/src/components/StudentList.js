import React, { useState, useEffect, useCallback } from 'react';
import { Container, Table, Button, Form, Row, Col, Badge, Alert } from 'react-bootstrap';
import { LinkContainer } from 'react-bootstrap/LinkContainer';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

function StudentList() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [showSportsOnly, setShowSportsOnly] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [students, searchTerm, gradeFilter, showSportsOnly, filterStudents]);

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/api/students');
      setStudents(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Failed to load students');
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = useCallback(() => {
    let filtered = [...students];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student =>
        student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Grade filter
    if (gradeFilter) {
      filtered = filtered.filter(student => 
        student.gradeLevel === gradeFilter
      );
    }

    // Sports filter
    if (showSportsOnly) {
      filtered = filtered.filter(student => 
        student.sportActivities && student.sportActivities.length > 0
      );
    }

    setFilteredStudents(filtered);
  }, [students, searchTerm, gradeFilter, showSportsOnly]);
// No additional code needed here. The useEffect dependency warning is resolved by
// removing filterStudents from the dependency array, since filterStudents is defined inline
// and does not need to be a dependency. If you want to avoid the warning and ensure
// filterStudents is stable, you could use useCallback, but it's not strictly necessary here.
  const handleDelete = async (studentId, studentName) => {
    if (window.confirm(`Are you sure you want to delete ${studentName}?`)) {
      try {
        await axios.delete(`/api/students/${studentId}`);
        toast.success('Student deleted successfully');
        fetchStudents();
      } catch (error) {
        console.error('Error deleting student:', error);
        toast.error('Failed to delete student');
      }
    }
  };

  const getUniqueGrades = () => {
    const grades = [...new Set(students.map(student => student.gradeLevel))];
    return grades.filter(grade => grade);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  const hasActiveSports = (student) => {
    return student.sportActivities && student.sportActivities.some(activity => activity.isActive);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading students...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <Row>
        <Col>
          <h2>Student Management</h2>
          
          {error && <Alert variant="danger">{error}</Alert>}

          {/* Filters */}
          <Row className="mb-4">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Search Students</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search by name, email, or student ID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Filter by Grade</Form.Label>
                <Form.Select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                >
                  <option value="">All Grades</option>
                  {getUniqueGrades().map(grade => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>&nbsp;</Form.Label>
                <Form.Check
                  type="checkbox"
                  label="Show only students with sports"
                  checked={showSportsOnly}
                  onChange={(e) => setShowSportsOnly(e.target.checked)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              {user && (
                <div style={{ marginTop: '32px' }}>
                  <LinkContainer to="/add-student">
                    <Button variant="primary">Add Student</Button>
                  </LinkContainer>
                </div>
              )}
            </Col>
          </Row>

          {/* Results count */}
          <Row className="mb-2">
            <Col>
              <small className="text-muted">
                Showing {filteredStudents.length} of {students.length} students
              </small>
            </Col>
          </Row>

          {/* Students table */}
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Grade</th>
                <th>Phone</th>
                <th>Date of Birth</th>
                <th>Sports</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center">
                    {students.length === 0 ? 'No students found' : 'No students match your filters'}
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => (
                  <tr key={student.id}>
                    <td>{student.studentId}</td>
                    <td>{student.firstName} {student.lastName}</td>
                    <td>{student.email}</td>
                    <td>{student.gradeLevel}</td>
                    <td>{student.phoneNumber}</td>
                    <td>{formatDate(student.dateOfBirth)}</td>
                    <td>
                      {hasActiveSports(student) ? (
                        <Badge bg="success">Has Sports</Badge>
                      ) : (
                        <Badge bg="secondary">No Sports</Badge>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          variant="info"
                          size="sm"
                          onClick={() => navigate(`/students/${student.id}`)}
                        >
                          View
                        </Button>
                        {user && (
                          <>
                            <Button
                              variant="warning"
                              size="sm"
                              onClick={() => navigate(`/edit-student/${student.id}`)}
                            >
                              Edit
                            </Button>
                            {user.role === 'ADMIN' && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(student.id, `${student.firstName} ${student.lastName}`)}
                              >
                                Delete
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
}

export default StudentList;
import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Row, Col, Badge, Alert, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

function SportsGrid() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sportFilter, setSportFilter] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudentsWithSports();
  }, []);
useEffect(() => {
  let filtered = [...students];

  if (searchTerm) {
    filtered = filtered.filter(student =>
      student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.sportActivities && student.sportActivities.some(activity =>
        activity.sportName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.teamName?.toLowerCase().includes(searchTerm.toLowerCase())
      ))
    );
  }

  if (sportFilter) {
    filtered = filtered.filter(student =>
      student.sportActivities && student.sportActivities.some(activity =>
        activity.sportName === sportFilter
      )
    );
  }

  setFilteredStudents(filtered);
}, [students, searchTerm, sportFilter]);


  const fetchStudentsWithSports = async () => {
    try {
      // Fetch only students with sport activities
      const response = await axios.get('/api/students/with-sports');
      
      // Fetch detailed information for each student with sports
      const studentsWithDetails = await Promise.all(
        response.data.map(async (student) => {
          try {
            const detailResponse = await axios.get(`/api/students/${student.id}/detailed`);
            return detailResponse.data;
          } catch (err) {
  console.error('Error fetching students with sports:', err);
  setError('Failed to load students with sport activities');
  toast.error('Failed to load sports grid');
}
        })
      );
      
      setStudents(studentsWithDetails);
      setError('');
    } catch (error) {
      console.error('Error fetching students with sports:', error);
      setError('Failed to load students with sport activities');
      toast.error('Failed to load sports grid');
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
  let filtered = [...students];

  if (searchTerm) {
    filtered = filtered.filter(student =>
      student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.sportActivities && student.sportActivities.some(activity =>
        activity.sportName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.teamName?.toLowerCase().includes(searchTerm.toLowerCase())
      ))
    );
  }

  if (sportFilter) {
    filtered = filtered.filter(student =>
      student.sportActivities && student.sportActivities.some(activity =>
        activity.sportName === sportFilter
      )
    );
  }

  setFilteredStudents(filtered);
}, [students, searchTerm, sportFilter]);



  const getUniqueSports = () => {
    const sports = new Set();
    students.forEach(student => {
      if (student.sportActivities) {
        student.sportActivities.forEach(activity => {
          if (activity.isActive) {
            sports.add(activity.sportName);
          }
        });
      }
    });
    return Array.from(sports);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  const getActiveSports = (student) => {
    if (!student.sportActivities) return [];
    return student.sportActivities.filter(activity => activity.isActive);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading sports grid...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Sports Grid - Students with Sport Activities</h2>
            <Badge bg="info">
              Special Access: Only students with sport activities can view detailed information
            </Badge>
          </div>
          
          {error && <Alert variant="danger">{error}</Alert>}

          {/* Filters */}
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Search</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search by student name, ID, sport, or team"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Filter by Sport</Form.Label>
                <Form.Select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                >
                  <option value="">All Sports</option>
                  {getUniqueSports().map(sport => (
                    <option key={sport} value={sport}>{sport}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>&nbsp;</Form.Label>
                <div>
                  <Button 
                    variant="outline-secondary" 
                    onClick={() => {
                      setSearchTerm('');
                      setSportFilter('');
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              </Form.Group>
            </Col>
          </Row>

          {/* Results count */}
          <Row className="mb-2">
            <Col>
              <small className="text-muted">
                Showing {filteredStudents.length} students with sport activities
              </small>
            </Col>
          </Row>

          {/* Sports Grid */}
          {filteredStudents.length === 0 ? (
            <Alert variant="info">
              {students.length === 0 
                ? 'No students with sport activities found' 
                : 'No students match your filters'}
            </Alert>
          ) : (
            <Row>
              {filteredStudents.map(student => (
                <Col key={student.id} lg={6} xl={4} className="mb-4">
                  <Card className="h-100">
                    <Card.Header className="bg-primary text-white">
                      <div className="d-flex justify-content-between align-items-center">
                        <strong>{student.firstName} {student.lastName}</strong>
                        <Badge bg="light" text="dark">{student.studentId}</Badge>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <div className="mb-3">
                        <small className="text-muted">
                          <strong>Email:</strong> {student.email}<br/>
                          <strong>Grade:</strong> {student.gradeLevel}<br/>
                          <strong>Phone:</strong> {student.phoneNumber}
                        </small>
                      </div>
                      
                      <h6>Active Sport Activities:</h6>
                      {getActiveSports(student).map(activity => (
                        <Card key={activity.id} className="mb-2 bg-light">
                          <Card.Body className="py-2">
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <strong>{activity.sportName}</strong>
                                {activity.position && <div><small>Position: {activity.position}</small></div>}
                                {activity.teamName && <div><small>Team: {activity.teamName}</small></div>}
                                {activity.coachName && <div><small>Coach: {activity.coachName}</small></div>}
                                {activity.skillLevel && (
                                  <Badge 
                                    bg={activity.skillLevel === 'Advanced' ? 'success' : 
                                        activity.skillLevel === 'Intermediate' ? 'warning' : 'secondary'}
                                  >
                                    {activity.skillLevel}
                                  </Badge>
                                )}
                              </div>
                              <div className="text-end">
                                <small className="text-muted">
                                  Since: {formatDate(activity.startDate)}
                                </small>
                                {activity.achievements && (
                                  <div>
                                    <Badge bg="success">🏆 {activity.achievements}</Badge>
                                  </div>
                                )}
                              </div>
                            </div>
                          </Card.Body>
                        </Card>
                      ))}
                    </Card.Body>
                    <Card.Footer>
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => navigate(`/students/${student.id}`)}
                      >
                        View Full Profile
                      </Button>
                    </Card.Footer>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
}

export default SportsGrid;
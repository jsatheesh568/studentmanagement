import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Button, Table, Badge, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

function StudentDetail() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accessDenied, setAccessDenied] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
  const fetchStudentDetail = async () => {
    try {
      const detailedResponse = await axios.get(`/api/students/${id}/detailed`);
      setStudent(detailedResponse.data);
      setAccessDenied(false);
    } catch (error) {
      if (error.response?.status === 403) {
        setAccessDenied(true);
        try {
          const basicResponse = await axios.get(`/api/students/${id}`);
          setStudent(basicResponse.data);
        } catch {
          setError('Student not found');
          toast.error('Student not found');
        }
      } else if (error.response?.status === 404) {
        setError('Student not found');
        toast.error('Student not found');
      } else {
        setError('Failed to load student details');
        toast.error('Failed to load student details');
      }
    } finally {
      setLoading(false);
    }
  };

  fetchStudentDetail();
}, [id]);
    
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  const getAge = (dateOfBirth) => {
    if (!dateOfBirth) return '';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getActiveSports = () => {
    if (!student?.sportActivities) return [];
    return student.sportActivities.filter(activity => activity.isActive);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading student details...</div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          {error}
          <div className="mt-3">
            <Button variant="outline-primary" onClick={() => navigate('/students')}>
              Back to Students
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  if (!student) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">Student not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Student Profile</h2>
        <div>
          <Button variant="outline-secondary" onClick={() => navigate('/students')} className="me-2">
            Back to List
          </Button>
          {user && (
            <Button variant="primary" onClick={() => navigate(`/edit-student/${student.id}`)}>
              Edit Student
            </Button>
          )}
        </div>
      </div>

      {accessDenied && (
        <Alert variant="warning" className="mb-4">
          <strong>Limited Access:</strong> Detailed information with sport activities is only available 
          for students who participate in sports. This student does not have any active sport activities.
        </Alert>
      )}

      <Row>
        <Col lg={6}>
          <Card className="mb-4">
            <Card.Header>
              <h5>Basic Information</h5>
            </Card.Header>
            <Card.Body>
              <Table borderless>
                <tbody>
                  <tr>
                    <td><strong>Student ID:</strong></td>
                    <td>{student.studentId}</td>
                  </tr>
                  <tr>
                    <td><strong>Full Name:</strong></td>
                    <td>{student.firstName} {student.lastName}</td>
                  </tr>
                  <tr>
                    <td><strong>Email:</strong></td>
                    <td>{student.email}</td>
                  </tr>
                  <tr>
                    <td><strong>Phone Number:</strong></td>
                    <td>{student.phoneNumber}</td>
                  </tr>
                  <tr>
                    <td><strong>Grade Level:</strong></td>
                    <td>{student.gradeLevel}</td>
                  </tr>
                  <tr>
                    <td><strong>Date of Birth:</strong></td>
                    <td>{formatDate(student.dateOfBirth)} ({getAge(student.dateOfBirth)} years old)</td>
                  </tr>
                  <tr>
                    <td><strong>Address:</strong></td>
                    <td>{student.address || 'Not provided'}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5>Sport Activities</h5>
              {!accessDenied && getActiveSports().length > 0 && (
                <Badge bg="success">Active Athlete</Badge>
              )}
            </Card.Header>
            <Card.Body>
              {accessDenied ? (
                <Alert variant="info">
                  Sport activity details are not available. Only students with active sport 
                  participation can view detailed sport information.
                </Alert>
              ) : getActiveSports().length === 0 ? (
                <Alert variant="secondary">
                  No active sport activities found for this student.
                </Alert>
              ) : (
                <div>
                  {getActiveSports().map(activity => (
                    <Card key={activity.id} className="mb-3 border-primary">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="text-primary">{activity.sportName}</h6>
                          {activity.skillLevel && (
                            <Badge 
                              bg={activity.skillLevel === 'Advanced' ? 'success' : 
                                  activity.skillLevel === 'Intermediate' ? 'warning' : 'secondary'}
                            >
                              {activity.skillLevel}
                            </Badge>
                          )}
                        </div>
                        
                        <Table size="sm" borderless>
                          <tbody>
                            {activity.position && (
                              <tr>
                                <td><strong>Position:</strong></td>
                                <td>{activity.position}</td>
                              </tr>
                            )}
                            {activity.teamName && (
                              <tr>
                                <td><strong>Team:</strong></td>
                                <td>{activity.teamName}</td>
                              </tr>
                            )}
                            {activity.coachName && (
                              <tr>
                                <td><strong>Coach:</strong></td>
                                <td>{activity.coachName}</td>
                              </tr>
                            )}
                            {activity.startDate && (
                              <tr>
                                <td><strong>Started:</strong></td>
                                <td>{formatDate(activity.startDate)}</td>
                              </tr>
                            )}
                            {activity.endDate && (
                              <tr>
                                <td><strong>Ended:</strong></td>
                                <td>{formatDate(activity.endDate)}</td>
                              </tr>
                            )}
                          </tbody>
                        </Table>

                        {activity.achievements && (
                          <div className="mt-2">
                            <Badge bg="success">🏆 {activity.achievements}</Badge>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* All sport activities (including inactive) - only shown if detailed access */}
      {!accessDenied && student.sportActivities && student.sportActivities.length > 0 && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5>All Sport Activities History</h5>
              </Card.Header>
              <Card.Body>
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Sport</th>
                      <th>Position</th>
                      <th>Team</th>
                      <th>Coach</th>
                      <th>Skill Level</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th>Achievements</th>
                    </tr>
                  </thead>
                  <tbody>
                    {student.sportActivities.map(activity => (
                      <tr key={activity.id}>
                        <td>{activity.sportName}</td>
                        <td>{activity.position || '-'}</td>
                        <td>{activity.teamName || '-'}</td>
                        <td>{activity.coachName || '-'}</td>
                        <td>
                          {activity.skillLevel && (
                            <Badge 
                              bg={activity.skillLevel === 'Advanced' ? 'success' : 
                                  activity.skillLevel === 'Intermediate' ? 'warning' : 'secondary'}
                            >
                              {activity.skillLevel}
                            </Badge>
                          )}
                        </td>
                        <td>{formatDate(activity.startDate)}</td>
                        <td>{formatDate(activity.endDate)}</td>
                        <td>
                          <Badge bg={activity.isActive ? 'success' : 'secondary'}>
                            {activity.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>{activity.achievements || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default StudentDetail;